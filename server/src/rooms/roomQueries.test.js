import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { setTimeout as sleep } from "node:timers/promises";
import { deleteAllRooms } from "../../test/helpers.js";
import { pool } from "../db.js";
import { hashToken } from "./credentials.js";
import {
  createRoom,
  deleteStaleRooms,
  findRoom,
  findSeat,
  joinRoom,
  saveRoom,
} from "./roomQueries.js";
import { startStaleRoomCleanup } from "./staleRooms.js";
import { toRoomState } from "./toRoomState.js";

const makeRoom = () => createRoom("password-hash", hashToken("creator-token"));

const makeFullRoom = async () => joinRoom((await makeRoom()).id, hashToken("guest-token"));

const setAge = (room, age) =>
  pool.query("UPDATE rooms SET updated_at = NOW() - $2::interval WHERE id = $1", [room.id, age]);

beforeEach(deleteAllRooms);

test("a room ID that already exists is generated again", async () => {
  const first = await makeRoom();
  const ids = [first.id, first.id, "NEWRM2"];
  const second = await createRoom("other-hash", hashToken("other"), () => ids.shift());

  expect(second.id).toBe("NEWRM2");
  expect(await findRoom(first.id)).toEqual(first);
});

test("creating gives up when every ID is taken", async () => {
  const { id } = await makeRoom();
  await expect(createRoom("hash", "hash", () => id)).rejects.toThrow("free room ID");
});

test("the creator gets either colour", async () => {
  const rooms = await Promise.all(Array.from({ length: 40 }, makeRoom));
  expect(new Set(rooms.map((room) => room.creator_color))).toEqual(new Set(["white", "black"]));
});

test("findSeat tells the creator, the guest and strangers apart", async () => {
  const room = await makeRoom();
  expect(findSeat(room, "creator-token")).toBe("creator");
  expect(findSeat(room, "guest-token")).toBeNull();

  const fullRoom = await joinRoom(room.id, hashToken("guest-token"));
  expect(findSeat(fullRoom, "guest-token")).toBe("guest");
  expect(findSeat(fullRoom, "stranger")).toBeNull();
  expect(findSeat(fullRoom, undefined)).toBeNull();
});

test("only one of two simultaneous joins gets the seat, and joining raises the version", async () => {
  const { id } = await makeRoom();
  const results = await Promise.all([joinRoom(id, hashToken("a")), joinRoom(id, hashToken("b"))]);
  const winners = results.filter(Boolean);
  expect(winners).toHaveLength(1);
  expect(winners[0].version).toBe(1);
});

test("saveRoom saves the changes, raises the version and sets updated_at", async () => {
  const room = await makeFullRoom();
  await setAge(room, "2 hours");
  const saved = await saveRoom({
    ...room,
    game: { ...room.game, moveCount: 7 },
    creator_color: "black",
    draw_offered_by: "white",
    rematch_requested_by: "black",
  });

  expect(saved).toMatchObject({
    creator_color: "black",
    draw_offered_by: "white",
    rematch_requested_by: "black",
    version: room.version + 1,
    guest_token_hash: room.guest_token_hash,
  });
  expect(saved.game).toEqual({ ...room.game, moveCount: 7 });
  expect(saved.updated_at >= room.updated_at).toBe(true);
  expect(await findRoom(room.id)).toEqual(saved);
});

test("saveRoom returns null and saves nothing on a version conflict", async () => {
  const room = await makeFullRoom();
  const results = await Promise.all([
    saveRoom({ ...room, draw_offered_by: "white" }),
    saveRoom({ ...room, draw_offered_by: "black" }),
  ]);
  const winners = results.filter(Boolean);
  expect(winners).toHaveLength(1);

  expect(await saveRoom({ ...room, draw_offered_by: null })).toBeNull();
  expect(await findRoom(room.id)).toEqual(winners[0]);
});

test("cleanup deletes old rooms and keeps active ones", async () => {
  const newRoom = await makeRoom();
  const waitingTooLong = await makeRoom();
  const activeGame = await makeFullRoom();
  const oldGame = await makeFullRoom();
  await setAge(newRoom, "59 minutes");
  await setAge(waitingTooLong, "61 minutes");
  await setAge(activeGame, "23 hours 59 minutes");
  await setAge(oldGame, "24 hours 1 minute");

  expect(await deleteStaleRooms()).toBe(2);
  expect(await findRoom(newRoom.id)).not.toBeNull();
  expect(await findRoom(activeGame.id)).not.toBeNull();
  expect(await findRoom(waitingTooLong.id)).toBeNull();
  expect(await findRoom(oldGame.id)).toBeNull();
});

test("toRoomState gives each seat its own view, without hashes", async () => {
  const room = await makeRoom();
  const waiting = toRoomState(room, "creator");
  expect(waiting).toEqual({
    roomId: room.id,
    yourColor: room.creator_color,
    opponentJoined: false,
    connected: { white: false, black: false },
    game: room.game,
    drawOfferedBy: null,
    rematchRequestedBy: null,
    version: 0,
  });

  const fullRoom = await joinRoom(room.id, hashToken("guest-token"));
  const connected = { white: true, black: false };
  expect(toRoomState(fullRoom, "creator", connected)).toMatchObject({
    opponentJoined: true,
    connected,
  });
  const guest = toRoomState(fullRoom, "guest");
  expect(guest.opponentJoined).toBe(true);
  expect(guest.yourColor).not.toBe(room.creator_color);
});

let timer;
afterEach(() => clearInterval(timer));

test("cleanup runs at startup without keeping the process alive", async () => {
  const room = await makeRoom();
  await setAge(room, "2 hours");
  timer = startStaleRoomCleanup();
  expect(timer.hasRef()).toBe(false);

  await sleep(200);
  expect(await findRoom(room.id)).toBeNull();
});

test("a failed cleanup is logged and doesn't crash", async () => {
  const query = spyOn(pool, "query").mockRejectedValue(new Error("database is down"));
  const log = spyOn(console, "error").mockImplementation(() => {});
  timer = startStaleRoomCleanup();
  await sleep(10);

  expect(log).toHaveBeenCalledWith("Deleting old rooms failed:", "database is down");
  query.mockRestore();
  log.mockRestore();
});
