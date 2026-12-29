import { afterAll, beforeAll, beforeEach, expect, spyOn, test } from "bun:test";
import { deleteAllRooms, resetRateLimits, startTestServer } from "../../test/helpers.js";
import { pool } from "../db.js";
import { MAX_REQUESTS } from "./rateLimits.js";
import { findRoom } from "./roomQueries.js";

const PASSWORD = "secret";
const PASSWORD_ERROR = { error: "Password must be 4 to 64 characters" };

let server;
let url;

beforeAll(async () => {
  ({ server, url } = await startTestServer());
});
afterAll(() => server.close());

beforeEach(async () => {
  resetRateLimits();
  await deleteAllRooms();
});

// Every answer in this file goes through here, so none of them may contain a hash
async function request(path, options) {
  const response = await fetch(url + path, options);
  const text = await response.text();
  expect(text).not.toMatch(/hash/i);
  const { rows } = await pool.query(
    "SELECT password_hash, creator_token_hash, guest_token_hash FROM rooms",
  );
  for (const hash of rows.flatMap(Object.values).filter(Boolean)) {
    expect(text).not.toContain(hash);
  }
  return { status: response.status, headers: response.headers, body: JSON.parse(text) };
}

const post = (path, body) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const createTestRoom = async () => (await post("/rooms", { password: PASSWORD })).body;
const join = (roomId, password = PASSWORD) => post(`/rooms/${roomId}/join`, { password });
const getRoom = (roomId, token) =>
  request(`/rooms/${roomId}`, { headers: { Authorization: `Bearer ${token}` } });

test("create, join, and each player sees the room from their own seat", async () => {
  const created = await post("/rooms", { password: PASSWORD });
  expect(created.status).toBe(201);
  expect(Object.keys(created.body).sort()).toEqual(["playerToken", "roomId"]);
  const { roomId, playerToken } = created.body;

  const waiting = await getRoom(roomId, playerToken);
  expect(waiting.status).toBe(200);
  expect(waiting.body).toMatchObject({ roomId, opponentJoined: false, version: 0 });
  expect(waiting.body.game.turn).toBe("white");

  const joined = await join(roomId);
  expect(joined.status).toBe(200);
  expect(joined.body.roomId).toBe(roomId);
  expect(joined.body.playerToken).not.toBe(playerToken);

  const creator = await getRoom(roomId, playerToken);
  const guest = await getRoom(roomId, joined.body.playerToken);
  expect(creator.body.opponentJoined).toBe(true);
  expect([creator.body.yourColor, guest.body.yourColor].sort()).toEqual(["black", "white"]);
  expect(guest.body.connected).toEqual({ white: false, black: false });
});

test("the database never holds the password or a token itself", async () => {
  const { roomId, playerToken } = await createTestRoom();
  const row = JSON.stringify(await findRoom(roomId));
  expect(row).not.toContain(PASSWORD);
  expect(row).not.toContain(playerToken);
});

test("wrong password, unknown room and full room each give their own error", async () => {
  const { roomId } = await createTestRoom();
  expect(await join(roomId, "wrong")).toMatchObject({
    status: 401,
    body: { error: "Wrong password" },
  });
  expect(await join("ZZZZZZ")).toMatchObject({
    status: 404,
    body: { error: "Room not found. Check the room ID" },
  });

  await join(roomId);
  const full = { status: 409, body: { error: "This room already has two players" } };
  expect(await join(roomId)).toMatchObject(full);
  // The same answer, so a full room doesn't tell whether a password is right
  expect(await join(roomId, "wrong")).toMatchObject(full);
});

test("malformed bodies give 400 for both create and join", async () => {
  const { roomId } = await createTestRoom();
  const bodies = [
    {},
    [],
    { password: null },
    { password: 12345 },
    { password: ["secret"] },
    { password: { length: 10 } },
    { password: "" },
    { password: "abc" },
    { password: "a".repeat(65) },
  ];
  for (const path of ["/rooms", `/rooms/${roomId}/join`]) {
    resetRateLimits();
    for (const body of bodies) {
      expect(await post(path, body)).toMatchObject({ status: 400, body: PASSWORD_ERROR });
    }
    expect(await request(path, { method: "POST" })).toMatchObject({
      status: 400,
      body: PASSWORD_ERROR,
    });
    const broken = { method: "POST", headers: { "Content-Type": "application/json" }, body: "{" };
    expect(await request(path, broken)).toMatchObject({
      status: 400,
      body: { error: "Invalid request" },
    });
  }
});

test("passwords of exactly 4 and 64 characters work", async () => {
  for (const password of ["abcd", "a".repeat(64)]) {
    const { body } = await post("/rooms", { password });
    expect((await join(body.roomId, password)).status).toBe(200);
  }
});

test("room IDs work in lower case and with spaces around them", async () => {
  const { roomId, playerToken } = await createTestRoom();
  const typed = encodeURIComponent(`  ${roomId.toLowerCase()} `);
  expect((await getRoom(typed, playerToken)).body.roomId).toBe(roomId);
  expect((await join(typed)).body.roomId).toBe(roomId);
});

test("strange room IDs give a clean error", async () => {
  expect((await join("K7M2Q%00")).status).toBe(404);
  expect((await getRoom("x'%20OR%201=1", "token")).status).toBe(404);
  expect((await join("%E0")).status).toBe(400);
});

test("two people joining at the same moment: one gets the seat, the other gets 409", async () => {
  const { roomId } = await createTestRoom();
  const answers = await Promise.all([join(roomId), join(roomId)]);
  expect(answers.map((answer) => answer.status).sort()).toEqual([200, 409]);

  const winner = answers.find((answer) => answer.status === 200);
  expect((await getRoom(roomId, winner.body.playerToken)).status).toBe(200);
});

test("reading a room needs a token from that room", async () => {
  const { roomId } = await createTestRoom();
  const other = await createTestRoom();
  expect((await request(`/rooms/${roomId}`)).status).toBe(401);
  expect((await getRoom(roomId, "wrong")).status).toBe(401);
  expect((await getRoom(roomId, other.playerToken)).status).toBe(401);
  expect((await getRoom("ZZZZZZ", other.playerToken)).status).toBe(404);
});

test("too many password attempts give 429, without using up room creation", async () => {
  const { roomId } = await createTestRoom();
  for (let i = 0; i < MAX_REQUESTS; i++) {
    expect((await join(roomId, "wrong")).status).toBe(401);
  }
  expect(await join(roomId)).toMatchObject({
    status: 429,
    body: { error: "Too many attempts. Wait a few minutes and try again" },
  });
  expect((await post("/rooms", { password: PASSWORD })).status).toBe(201);
});

test("creating too many rooms gives 429", async () => {
  // Bad bodies count too, and skip the slow password hashing
  for (let i = 0; i < MAX_REQUESTS; i++) await post("/rooms", {});
  expect((await post("/rooms", { password: PASSWORD })).status).toBe(429);
});

test("a database failure gives a general message", async () => {
  const query = spyOn(pool, "query").mockRejectedValueOnce(new Error("secret database detail"));
  const log = spyOn(console, "error").mockImplementation(() => {});
  const { status, body } = await getRoom("ZZZZZZ", "token");
  expect(status).toBe(500);
  expect(body).toEqual({ error: "Internal server error" });
  query.mockRestore();
  log.mockRestore();
});

test("the browser may send the Authorization header from the client address", async () => {
  const response = await fetch(`${url}/rooms/K7M2QX`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5173",
      "Access-Control-Request-Method": "GET",
      "Access-Control-Request-Headers": "authorization",
    },
  });
  expect(response.headers.get("access-control-allow-origin")).toBe("http://localhost:5173");
  expect(response.headers.get("access-control-allow-headers")).toContain("authorization");
});
