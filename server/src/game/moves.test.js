import { afterAll, afterEach, beforeAll, beforeEach, expect, spyOn, test } from "bun:test";
import { gameFromFen } from "../../../shared/chess/fen.js";
import { SOCKET_EVENTS } from "../../../shared/socketEvents.js";
import { deleteAllRooms } from "../../test/helpers.js";
import {
  connectPlayer,
  createWaitingRoom,
  disconnectAllPlayers,
  playMoves,
  startGame,
  startGameServer,
  stopGameServer,
} from "../../test/players.js";
import { pool } from "../db.js";
import { findRoom, saveRoom } from "../rooms/roomQueries.js";

const ROUNDS = 10;

beforeAll(() => startGameServer());
afterAll(() => stopGameServer());
beforeEach(deleteAllRooms);
afterEach(disconnectAllPlayers);

test("a full game to checkmate, then nothing more is accepted", async () => {
  const { white, black, roomId } = await startGame();
  await playMoves({ white, black }, "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7");

  const result = { winner: "white", reason: "checkmate" };
  expect(white.getRoom().game.result).toEqual(result);
  expect(black.getRoom().game).toEqual(white.getRoom().game);
  expect((await findRoom(roomId)).game.result).toEqual(result);

  const over = { ok: false, error: "The game is over" };
  expect(await black.move("e8", "f7")).toEqual(over);
  expect(await black.send(SOCKET_EVENTS.GAME_RESIGN)).toEqual(over);
  expect(await white.send(SOCKET_EVENTS.DRAW_OFFER)).toEqual(over);
  expect(await black.send(SOCKET_EVENTS.DRAW_CLAIM)).toEqual(over);
});

test("moves out of turn, for the opponent's pieces and against the rules are refused", async () => {
  const { white, black, roomId } = await startGame();
  const before = await findRoom(roomId);
  const notYourTurn = { ok: false, error: "It isn't your turn" };
  const notAllowed = { ok: false, error: "That move isn't allowed" };

  expect(await black.move("e7", "e5")).toEqual(notYourTurn);
  expect(await black.move("e2", "e4")).toEqual(notYourTurn);
  expect(await white.move("e7", "e5")).toEqual(notAllowed);
  expect(await white.move("e2", "e5")).toEqual(notAllowed);
  expect(await white.move("e4", "e5")).toEqual(notAllowed);
  expect(await white.move("e2", "e4", "queen")).toEqual(notAllowed);
  expect(await findRoom(roomId)).toEqual(before);
});

test("no move, resignation or claim before the guest joins", async () => {
  const { room, creatorAuth } = await createWaitingRoom();
  const creator = connectPlayer(creatorAuth);
  await creator.waitFor(() => true);
  const notJoined = { ok: false, error: "Your opponent hasn't joined yet" };

  expect(await creator.move("e2", "e4")).toEqual(notJoined);
  expect(await creator.send(SOCKET_EVENTS.GAME_RESIGN)).toEqual(notJoined);
  expect((await creator.send(SOCKET_EVENTS.GAME_CLAIM_WIN)).ok).toBe(false);
  expect((await creator.send(SOCKET_EVENTS.DRAW_OFFER)).ok).toBe(false);
  expect((await creator.send(SOCKET_EVENTS.GAME_REMATCH)).ok).toBe(false);
  expect(await findRoom(room.id)).toEqual(room);
});

test("the same move sent twice is played once", async () => {
  for (let round = 0; round < ROUNDS; round++) {
    const { white, roomId } = await startGame();
    const acks = await Promise.all([white.move("e2", "e4"), white.move("e2", "e4")]);
    expect(acks.filter((ack) => ack.ok)).toHaveLength(1);
    expect((await findRoom(roomId)).game.moveCount).toBe(1);
  }
});

test("a repeated move that arrives later is refused too", async () => {
  const { white, black } = await startGame();
  const move = { from: "g1", to: "f3", moveCount: 0 };
  expect(await white.send(SOCKET_EVENTS.MOVE_MAKE, move)).toEqual({ ok: true });
  await playMoves({ white, black }, "g8f6");
  expect(await white.send(SOCKET_EVENTS.MOVE_MAKE, move)).toEqual({
    ok: false,
    error: "The board has changed",
  });
});

test("a move racing a resignation: only one is saved", async () => {
  for (let round = 0; round < ROUNDS; round++) {
    const { white, black, roomId } = await startGame();
    const { version } = await findRoom(roomId);
    // Alternate who sends first
    const events = [() => white.move("e2", "e4"), () => black.send(SOCKET_EVENTS.GAME_RESIGN)];
    const acks = await Promise.all((round % 2 ? events : events.toReversed()).map((run) => run()));
    const room = await findRoom(roomId);

    const savedCount = acks.filter((ack) => ack.ok).length;
    expect(room.version).toBe(version + savedCount);
    if (savedCount === 1) {
      expect(room.game.moveCount === 1).toBe(room.game.result === null);
    } else {
      // Not at the same moment after all: the move came first, then the resignation
      expect(room.game).toMatchObject({ moveCount: 1, result: { winner: "white" } });
    }
  }
});

test("a move and a resignation that read the same version: only one is saved", async () => {
  const { white, black, roomId } = await startGame();
  const { version } = await findRoom(roomId);

  // Both reads wait for each other, so both events decide on the same version
  const realQuery = pool.query.bind(pool);
  const bothRead = Promise.withResolvers();
  let readCount = 0;
  const query = spyOn(pool, "query").mockImplementation(async (...args) => {
    const result = await realQuery(...args);
    if (!args[0].startsWith("SELECT")) return result;
    readCount += 1;
    if (readCount === 2) bothRead.resolve();
    await bothRead.promise;
    return result;
  });
  const acks = await Promise.all([
    white.move("e2", "e4"),
    black.send(SOCKET_EVENTS.GAME_RESIGN),
  ]);
  query.mockRestore();

  expect(acks.filter((ack) => ack.ok)).toHaveLength(1);
  expect(acks.find((ack) => !ack.ok).error).toBe("The game has just changed. Try again");
  expect((await findRoom(roomId)).version).toBe(version + 1);
});

test("promotion works, and a promotion without a piece is refused", async () => {
  const { white, black } = await startGame((room) =>
    saveRoom({ ...room, game: gameFromFen("7k/P7/8/8/8/8/8/K7 w - - 0 1") }),
  );
  expect((await white.move("a7", "a8")).ok).toBe(false);
  expect((await white.move("a7", "a8", "king")).ok).toBe(false);
  expect(await white.move("a7", "a8", "knight")).toEqual({ ok: true });
  const { game } = await black.waitFor((room) => room.game.moveCount === 1);
  expect(game.board.a8.type).toBe("knight");
});

test("broken payloads get one error answer each and never crash the server", async () => {
  const { white, black, roomId } = await startGame();
  const before = await findRoom(roomId);
  const payloads = [
    null,
    5,
    "e2e4",
    true,
    [],
    {},
    [[["e2"]]],
    { moveCount: 0 },
    { from: null, to: null, moveCount: 0 },
    { from: "__proto__", to: "constructor", moveCount: 0 },
    { from: ["e2"], to: "e4", moveCount: 0 },
    { from: "e2", to: { a: 1 }, moveCount: 0 },
    { from: "e2", to: "e4", promotion: null, moveCount: 0 },
    { from: "e2", to: "e4", promotion: {}, moveCount: 0 },
    { from: "e2", to: "e4" },
    { from: "e2", to: "e4", moveCount: "0" },
    { from: "e2", to: "e4", moveCount: -1 },
    Buffer.from("e2e4"),
  ];
  for (const payload of payloads) {
    const ack = await white.send(SOCKET_EVENTS.MOVE_MAKE, payload);
    expect(ack).toEqual({ ok: false, error: expect.any(String) });
    const answer = await white.send(SOCKET_EVENTS.DRAW_RESPOND, payload);
    expect(answer).toEqual({ ok: false, error: expect.any(String) });
  }
  expect((await white.send(SOCKET_EVENTS.MOVE_MAKE)).ok).toBe(false);
  expect(await findRoom(roomId)).toEqual(before);
  await playMoves({ white, black }, "e2e4 e7e5");
});

test("events without an ack function work and don't crash the server", async () => {
  const { white, black } = await startGame();
  for (const event of Object.values(SOCKET_EVENTS)) {
    if (event === SOCKET_EVENTS.GAME_RESIGN) continue;
    white.socket.emit(event);
    white.socket.emit(event, null);
    white.socket.emit(event, 1, "two", [3]);
  }
  white.socket.emit(SOCKET_EVENTS.MOVE_MAKE, { from: "e2", to: "e4", moveCount: 0 });
  await black.waitFor((room) => room.game.moveCount === 1);
  await playMoves({ white, black }, "e7e5");
});

test("a database failure is logged, answered in general words, and saves nothing", async () => {
  const { white, roomId } = await startGame();
  const query = spyOn(pool, "query").mockRejectedValueOnce(new Error("secret database detail"));
  const log = spyOn(console, "error").mockImplementation(() => {});
  expect(await white.move("e2", "e4")).toEqual({
    ok: false,
    error: "Something went wrong. Try again",
  });
  expect(log).toHaveBeenCalledTimes(1);
  query.mockRestore();
  log.mockRestore();

  expect((await findRoom(roomId)).game.moveCount).toBe(0);
  expect(await white.move("e2", "e4")).toEqual({ ok: true });
});
