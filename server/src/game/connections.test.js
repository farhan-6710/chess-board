import { afterAll, afterEach, beforeAll, beforeEach, expect, spyOn, test } from "bun:test";
import { once } from "node:events";
import { SOCKET_EVENTS } from "../../../shared/socketEvents.js";
import { deleteAllRooms, resetRateLimits } from "../../test/helpers.js";
import {
  connectPlayer,
  createFullRoom,
  createWaitingRoom,
  disconnectAllPlayers,
  isEveryoneConnected,
  openSocket,
  playMoves,
  postPassword,
  restartGameServer,
  startGame,
  startGameServer,
  stopGameServer,
} from "../../test/players.js";
import { pool } from "../db.js";
import { hashToken } from "../rooms/credentials.js";
import { findRoom, joinRoom, saveRoom } from "../rooms/roomQueries.js";

beforeAll(() => startGameServer());
afterAll(() => stopGameServer());
beforeEach(deleteAllRooms);
afterEach(disconnectAllPlayers);

const getRefusal = (auth) =>
  new Promise((resolve) => openSocket(auth).once("connect_error", resolve));

test("a missing room, a wrong token and a server failure are told apart", async () => {
  const { creatorAuth } = await createFullRoom();
  const missing = await getRefusal({ ...creatorAuth, roomId: "ZZZZZZ" });
  expect(missing.data).toEqual({ status: 404 });
  const wrong = await getRefusal({ ...creatorAuth, playerToken: "wrong" });
  expect(wrong.data).toEqual({ status: 401 });

  const query = spyOn(pool, "query").mockRejectedValueOnce(new Error("secret database detail"));
  const log = spyOn(console, "error").mockImplementation(() => {});
  const failed = await getRefusal(creatorAuth);
  expect(failed.data).toEqual({ status: 500 });
  expect(failed.message).toBe("Internal server error");
  query.mockRestore();
  log.mockRestore();
});

test("strange auth values are refused without crashing", async () => {
  const { creatorAuth } = await createFullRoom();
  const values = [undefined, null, 5, {}, [], ["a"], true, "x".repeat(500)];
  for (const value of values) {
    expect((await getRefusal({ ...creatorAuth, roomId: value })).data.status).toBe(404);
    expect((await getRefusal({ ...creatorAuth, playerToken: value })).data.status).toBe(401);
  }
  expect((await getRefusal(undefined)).data.status).toBe(404);
});

test("room IDs work in lower case and with spaces, as in the HTTP API", async () => {
  const { room, creatorAuth } = await createFullRoom();
  const player = connectPlayer({ ...creatorAuth, roomId: ` ${room.id.toLowerCase()} ` });
  expect((await player.waitFor(() => true)).roomId).toBe(room.id);
});

test("the creator learns that the guest arrived, and each player gets their own colour", async () => {
  const { room, creatorAuth } = await createWaitingRoom();
  const creator = connectPlayer(creatorAuth);
  expect(await creator.waitFor(() => true)).toMatchObject({
    opponentJoined: false,
    yourColor: room.creator_color,
  });

  await joinRoom(room.id, hashToken("guest-token"));
  const guest = connectPlayer({ roomId: room.id, playerToken: "guest-token" });
  const seenByCreator = await creator.waitFor(isEveryoneConnected);
  const seenByGuest = await guest.waitFor(isEveryoneConnected);
  expect(seenByCreator.opponentJoined).toBe(true);
  expect(seenByCreator.yourColor).toBe(room.creator_color);
  expect(seenByGuest.yourColor).not.toBe(room.creator_color);
});

test("updates never contain a hash or a token", async () => {
  const { creator, guest, guestAuth, roomId } = await startGame();
  const text = JSON.stringify([creator.updates, guest.updates]);
  const row = await findRoom(roomId);
  expect(text).not.toMatch(/hash|token/i);
  expect(text).not.toContain(row.guest_token_hash);
  expect(text).not.toContain(guestAuth.playerToken);
});

test("the player who stays sees the other one leave and return", async () => {
  const { white, black, blackAuth } = await startGame();
  await playMoves({ white, black }, "e2e4");
  black.socket.disconnect();
  expect((await white.waitFor((room) => !room.connected.black)).connected.white).toBe(true);

  const returned = connectPlayer(blackAuth);
  const room = await returned.waitFor(isEveryoneConnected);
  expect(room.yourColor).toBe("black");
  expect(room.game.moveCount).toBe(1);
  await white.waitFor(isEveryoneConnected);
});

test("one seat in two tabs: both update, and closing one doesn't disconnect the player", async () => {
  const { white, black, whiteAuth } = await startGame();
  const secondTab = connectPlayer(whiteAuth);
  await secondTab.waitFor(isEveryoneConnected);

  expect(await secondTab.move("e2", "e4")).toEqual({ ok: true });
  const isMoved = (room) => room.game.moveCount === 1;
  await Promise.all([white, black, secondTab].map((player) => player.waitFor(isMoved)));

  // Leaving sends an update, so count them to know that this one has arrived
  const updateCount = black.updates.length;
  secondTab.socket.disconnect();
  await black.waitFor(() => black.updates.length > updateCount);
  expect(black.updates.every((room) => room.connected.black)).toBe(true);
  expect(black.getRoom().connected).toEqual({ white: true, black: true });

  white.socket.disconnect();
  await black.waitFor((room) => !room.connected.white);
});

test("a server restart in the middle of a game loses nothing", async () => {
  const { white, black, roomId } = await startGame();
  await playMoves({ white, black }, "e2e4 e7e5 g1f3");
  const before = await findRoom(roomId);

  const reconnected = [white, black].map(({ socket }) => once(socket, "connect"));
  const counts = [white, black].map(({ updates }) => updates.length);
  await restartGameServer();
  await Promise.all(reconnected);
  await Promise.all(
    [white, black].map((player, index) =>
      player.waitFor((room) => player.updates.length > counts[index] && isEveryoneConnected(room)),
    ),
  );

  expect(await findRoom(roomId)).toEqual(before);
  expect(white.getRoom()).toMatchObject({ yourColor: "white", game: before.game });
  expect(black.getRoom()).toMatchObject({ yourColor: "black", game: before.game });
  await playMoves({ white, black }, "b8c6 f1c4");
});

test("an old broadcast that arrives late doesn't bring back old state", async () => {
  const { white, black, roomId } = await startGame();
  const versionBefore = white.getRoom().version;

  // Hold the answer of the read that black's disconnection causes, after it was read
  const realQuery = pool.query.bind(pool);
  const held = Promise.withResolvers();
  const isRead = Promise.withResolvers();
  const query = spyOn(pool, "query").mockImplementationOnce(async (...args) => {
    const result = await realQuery(...args);
    isRead.resolve();
    await held.promise;
    return result;
  });
  black.socket.disconnect();
  await isRead.promise;

  expect(await white.move("e2", "e4")).toEqual({ ok: true });
  await white.waitFor((room) => room.game.moveCount === 1);
  const updateCount = white.updates.length;
  held.resolve();
  await white.waitFor(() => white.updates.length > updateCount);
  query.mockRestore();

  expect(white.updates.at(-1).version).toBe(versionBefore);
  expect(white.getRoom().version).toBe(versionBefore + 1);
  expect(white.getRoom().connected).toEqual({ white: true, black: false });
  expect((await findRoom(roomId)).version).toBe(versionBefore + 1);
});

test("when a room can't be read after connecting, the client connects again by itself", async () => {
  const { creatorAuth } = await createFullRoom();
  const realQuery = pool.query.bind(pool);
  const log = spyOn(console, "error").mockImplementation(() => {});
  // The first read checks the token. The second one is for the update
  const query = spyOn(pool, "query")
    .mockImplementationOnce(realQuery)
    .mockRejectedValueOnce(new Error("database is down"));

  const player = connectPlayer(creatorAuth);
  await player.waitFor(() => true);
  expect(log).toHaveBeenCalledWith("Sending a room failed:", expect.any(Error));
  query.mockRestore();
  log.mockRestore();
});

test("a message that is too large closes only that connection", async () => {
  const { white, black } = await startGame();
  const reason = once(white.socket, "disconnect");
  white.socket.emit(SOCKET_EVENTS.MOVE_MAKE, { from: "x".repeat(20_000) });
  await reason;
  expect(black.socket.connected).toBe(true);
  await once(white.socket, "connect");
  await playMoves({ white, black }, "e2e4");
});

test("HTTP and sockets share one server, from joining to the first update", async () => {
  resetRateLimits();
  const creatorSeat = await postPassword("/rooms");
  const creator = connectPlayer(creatorSeat);
  await creator.waitFor(() => true);
  const guest = connectPlayer(await postPassword(`/rooms/${creatorSeat.roomId}/join`));
  await Promise.all([creator, guest].map((player) => player.waitFor(isEveryoneConnected)));
});

test("saving and reading a deleted room is answered, not a crash", async () => {
  const { white, roomId } = await startGame();
  const room = await findRoom(roomId);
  await deleteAllRooms();
  expect(await white.move("e2", "e4")).toEqual({
    ok: false,
    error: "This room no longer exists",
  });
  expect(await saveRoom(room)).toBeNull();
});
