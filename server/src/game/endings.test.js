import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "bun:test";
import { once } from "node:events";
import { setTimeout as sleep } from "node:timers/promises";
import { gameFromFen } from "../../../shared/chess/fen.js";
import { SOCKET_EVENTS } from "../../../shared/socketEvents.js";
import { deleteAllRooms, resetRateLimits } from "../../test/helpers.js";
import {
  connectPlayer,
  disconnectAllPlayers,
  isEveryoneConnected,
  playMoves,
  postPassword,
  restartGameServer,
  startGame,
  startGameServer,
  stopGameServer,
} from "../../test/players.js";
import { findRoom, saveRoom } from "../rooms/roomQueries.js";
import { markDisconnected } from "./presence.js";

const { DRAW_CLAIM, DRAW_OFFER, DRAW_RESPOND, GAME_CLAIM_WIN, GAME_REMATCH, GAME_RESIGN } =
  SOCKET_EVENTS;
const SHORT_DELAY_MS = 300;
const TOO_EARLY = { ok: false, error: "Your opponent hasn't been away long enough" };

beforeAll(() => startGameServer());
afterAll(() => stopGameServer());
beforeEach(deleteAllRooms);
afterEach(disconnectAllPlayers);

const usePosition = (fen) => (room) => saveRoom({ ...room, game: gameFromFen(fen) });

// --- draws ---

test("a draw needs both sides to have moved, one offer at a time, and the other's answer", async () => {
  const { white, black } = await startGame();
  await playMoves({ white, black }, "e2e4");
  expect((await white.send(DRAW_OFFER)).error).toContain("after both sides have moved");
  await playMoves({ white, black }, "e7e5");

  expect((await black.send(DRAW_RESPOND, { accept: true })).ok).toBe(false);
  expect(await white.send(DRAW_OFFER)).toEqual({ ok: true });
  await black.waitFor((room) => room.drawOfferedBy === "white");
  expect((await white.send(DRAW_OFFER)).ok).toBe(false);
  expect((await black.send(DRAW_OFFER)).ok).toBe(false);
  expect((await white.send(DRAW_RESPOND, { accept: true })).ok).toBe(false);

  expect(await black.send(DRAW_RESPOND, { accept: true })).toEqual({ ok: true });
  const room = await white.waitFor(({ game }) => game.result);
  expect(room.game.result).toEqual({ winner: null, reason: "agreement" });
  expect(room.drawOfferedBy).toBeNull();
});

test("a declined offer is gone, and a new one can be made", async () => {
  const { white, black } = await startGame();
  await playMoves({ white, black }, "e2e4 e7e5");
  await white.send(DRAW_OFFER);
  expect(await black.send(DRAW_RESPOND, { accept: false })).toEqual({ ok: true });
  const room = await white.waitFor(({ drawOfferedBy }) => !drawOfferedBy);
  expect(room.game.result).toBeNull();
  expect((await black.send(DRAW_RESPOND, { accept: true })).ok).toBe(false);
  expect(await black.send(DRAW_OFFER)).toEqual({ ok: true });
});

test("your own move keeps your offer open; the opponent's move ends it", async () => {
  const { white, black } = await startGame();
  await playMoves({ white, black }, "e2e4 e7e5");
  await white.send(DRAW_OFFER);
  await playMoves({ white, black }, "g1f3");
  expect(black.getRoom().drawOfferedBy).toBe("white");
  await playMoves({ white, black }, "b8c6");
  expect(black.getRoom().drawOfferedBy).toBeNull();
  expect((await black.send(DRAW_RESPOND, { accept: true })).ok).toBe(false);
});

test("the end of the game ends an offer, by checkmate and by resignation", async () => {
  const mated = await startGame();
  await playMoves(mated, "f2f3 e7e5 g2g4");
  await mated.black.send(DRAW_OFFER);
  await playMoves(mated, "d8h4");
  expect(mated.white.getRoom()).toMatchObject({
    drawOfferedBy: null,
    game: { result: { winner: "black", reason: "checkmate" } },
  });

  const resigned = await startGame();
  await playMoves(resigned, "e2e4 e7e5");
  await resigned.white.send(DRAW_OFFER);
  await resigned.white.send(GAME_RESIGN);
  const room = await resigned.black.waitFor(({ game }) => game.result);
  expect(room.drawOfferedBy).toBeNull();
});

test("a draw by repetition is claimed only by the player to move", async () => {
  const { white, black } = await startGame();
  expect((await white.send(DRAW_CLAIM)).error).toBe("There is no draw to claim");
  await playMoves({ white, black }, "g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8");

  expect((await black.send(DRAW_CLAIM)).error).toContain("only on your turn");
  expect(await white.send(DRAW_CLAIM)).toEqual({ ok: true });
  const { game } = await black.waitFor((room) => room.game.result);
  expect(game.result).toEqual({ winner: null, reason: "threefold-repetition" });
});

// --- resigning and claiming a win ---

test("resigning loses, on either turn, and draws against a lone king", async () => {
  const first = await startGame();
  expect(await first.black.send(GAME_RESIGN)).toEqual({ ok: true });
  expect((await first.white.waitFor(({ game }) => game.result)).game.result).toEqual({
    winner: "white",
    reason: "resignation",
  });

  const second = await startGame(usePosition("7k/P7/8/8/8/8/8/K7 w - - 0 1"));
  await second.white.send(GAME_RESIGN);
  const { game } = await second.black.waitFor((room) => room.game.result);
  expect(game.result).toEqual({ winner: null, reason: "resignation" });
});

test("a win can't be claimed against someone present, or before 60 seconds", async () => {
  const { white, black } = await startGame();
  expect(await white.send(GAME_CLAIM_WIN)).toEqual(TOO_EARLY);
  black.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  expect(await white.send(GAME_CLAIM_WIN)).toEqual(TOO_EARLY);
});

// Asks until the server agrees. The caller checks how long that took
async function claimUntilAccepted(player) {
  const ack = await player.send(GAME_CLAIM_WIN);
  if (ack.ok) return;
  expect(ack).toEqual(TOO_EARLY);
  await claimUntilAccepted(player);
}

test("a win can be claimed once the delay is over", async () => {
  await restartGameServer({ claimWinDelayMs: SHORT_DELAY_MS });
  const { white, black } = await startGame();
  const leftAt = Date.now();
  black.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  await claimUntilAccepted(white);

  expect(Date.now() - leftAt).toBeGreaterThanOrEqual(SHORT_DELAY_MS);
  const { game } = await white.waitFor((room) => room.game.result);
  expect(game.result).toEqual({ winner: "white", reason: "abandonment" });
  expect((await white.send(GAME_CLAIM_WIN)).error).toBe("The game is over");
  await restartGameServer();
});

test("a win can't be claimed after the opponent returns, and leaving again starts a new wait", async () => {
  await restartGameServer({ claimWinDelayMs: SHORT_DELAY_MS });
  const { white, black, blackAuth } = await startGame();
  black.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  // Longer than the delay: the win could be claimed now, but nobody does
  await sleep(SHORT_DELAY_MS + 50);

  const returned = connectPlayer(blackAuth);
  await Promise.all([white, returned].map((player) => player.waitFor(isEveryoneConnected)));
  expect(await white.send(GAME_CLAIM_WIN)).toEqual(TOO_EARLY);

  const leftAt = Date.now();
  returned.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  await claimUntilAccepted(white);
  expect(Date.now() - leftAt).toBeGreaterThanOrEqual(SHORT_DELAY_MS);
  await restartGameServer();
});

test("after a server restart, the wait is counted from the restart", async () => {
  const { white, black } = await startGame();
  black.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  await sleep(SHORT_DELAY_MS + 50);

  const restartedAt = Date.now();
  const reconnected = once(white.socket, "connect");
  await restartGameServer({ claimWinDelayMs: SHORT_DELAY_MS });
  await reconnected;
  await claimUntilAccepted(white);
  expect(Date.now() - restartedAt).toBeGreaterThanOrEqual(SHORT_DELAY_MS);
  await restartGameServer();
});

test("forgetting old disconnections doesn't stop anyone from claiming a win", async () => {
  await restartGameServer({ claimWinDelayMs: SHORT_DELAY_MS });
  const { white, black } = await startGame();
  black.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  await sleep(SHORT_DELAY_MS + 50);
  // Someone in another room leaves, which removes black's old time
  markDisconnected("ZZZZZZ", "guest");
  expect(await white.send(GAME_CLAIM_WIN)).toEqual({ ok: true });
  await restartGameServer();
});

// --- rematch ---

test("a rematch needs the end of the game and both players", async () => {
  const { white, black } = await startGame();
  expect((await white.send(GAME_REMATCH)).error).toBe("The game isn't over yet");
  await black.send(GAME_RESIGN);
  black.socket.disconnect();
  await white.waitFor((room) => !room.connected.black);
  expect((await white.send(GAME_REMATCH)).error).toBe("Your opponent isn't here");
});

test("a rematch starts when both asked, with colours swapped and offers cleared", async () => {
  const { white, black, roomId } = await startGame();
  await playMoves({ white, black }, "e2e4 e7e5");
  await black.send(GAME_RESIGN);

  expect(await white.send(GAME_REMATCH)).toEqual({ ok: true });
  await black.waitFor((room) => room.rematchRequestedBy === "white");
  const { version } = await findRoom(roomId);
  expect(await white.send(GAME_REMATCH)).toEqual({ ok: true });
  expect((await findRoom(roomId)).version).toBe(version);

  expect(await black.send(GAME_REMATCH)).toEqual({ ok: true });
  const isNewGame = (room) => !room.game.result;
  const oldWhite = await white.waitFor(isNewGame);
  const oldBlack = await black.waitFor(isNewGame);
  expect(oldWhite).toMatchObject({
    yourColor: "black",
    drawOfferedBy: null,
    rematchRequestedBy: null,
    connected: { white: true, black: true },
    game: { moveCount: 0, turn: "white" },
  });
  expect(oldBlack.yourColor).toBe("white");

  // The same connections now play the other colours
  expect((await white.move("e2", "e4")).error).toBe("It isn't your turn");
  await playMoves({ white: black, black: white }, "e2e4 e7e5");
  await black.send(GAME_RESIGN);
  const { game } = await white.waitFor((room) => room.game.result);
  expect(game.result.winner).toBe("black");
});

test("presence follows the swapped colours", async () => {
  const { white, black } = await startGame();
  await black.send(GAME_RESIGN);
  await white.send(GAME_REMATCH);
  await black.send(GAME_REMATCH);
  await white.waitFor((room) => !room.game.result);
  black.socket.disconnect();
  const { connected } = await white.waitFor((room) => !isEveryoneConnected(room));
  expect(connected).toEqual({ white: false, black: true });
});

test("both asking for a rematch at once never swaps twice or gets stuck", async () => {
  for (let round = 0; round < 10; round++) {
    const { white, black, roomId } = await startGame();
    await black.send(GAME_RESIGN);
    const { creator_color: oldColor } = await findRoom(roomId);
    const acks = await Promise.all([white.send(GAME_REMATCH), black.send(GAME_REMATCH)]);
    const isSaved = acks.map((ack) => ack.ok);
    // One was refused because both read the same version: asking again starts the game
    if (!isSaved[0]) await white.send(GAME_REMATCH);
    if (!isSaved[1]) await black.send(GAME_REMATCH);
    const room = await findRoom(roomId);
    expect(room.game).toMatchObject({ moveCount: 0, result: null });
    expect(room.creator_color).not.toBe(oldColor);
  }
});

test("a guest who has just joined can't lose at once for not being connected yet", async () => {
  await restartGameServer({ claimWinDelayMs: SHORT_DELAY_MS });
  // The server has been running longer than the delay
  await sleep(SHORT_DELAY_MS + 50);
  resetRateLimits();
  const creatorSeat = await postPassword("/rooms");
  const joinedAt = Date.now();
  await postPassword(`/rooms/${creatorSeat.roomId}/join`);

  const creator = connectPlayer(creatorSeat);
  await creator.waitFor(() => true);
  await claimUntilAccepted(creator);
  expect(Date.now() - joinedAt).toBeGreaterThanOrEqual(SHORT_DELAY_MS);
  await restartGameServer();
});
