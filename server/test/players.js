// Real Socket.IO players for the tests in src/game/
import { io as connect } from "socket.io-client";
import { SOCKET_EVENTS } from "../../shared/socketEvents.js";
import { startServer } from "../src/index.js";
import { createPlayerToken, hashToken } from "../src/rooms/credentials.js";
import { createRoom, joinRoom } from "../src/rooms/roomQueries.js";

let server;
let sockets = [];

export async function startGameServer({ port = 0, claimWinDelayMs } = {}) {
  server = await startServer({ port, claimWinDelayMs });
}

export const stopGameServer = () => server.io.close();

// The players stay, and connect again by themselves
export async function restartGameServer(options) {
  const { port } = server;
  await stopGameServer();
  await startGameServer({ port, ...options });
}

// Creates or joins a room over HTTP, as the real client does. Returns { roomId, playerToken }
export async function postPassword(path) {
  const response = await fetch(`http://localhost:${server.port}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: "secret" }),
  });
  return response.json();
}

export function disconnectAllPlayers() {
  for (const socket of sockets) socket.disconnect();
  sockets = [];
}

export function openSocket(auth) {
  const socket = connect(`http://localhost:${server.port}`, {
    auth,
    forceNew: true,
    reconnectionDelay: 20,
    reconnectionDelayMax: 50,
  });
  sockets = [...sockets, socket];
  return socket;
}

// A player remembers every update. `waitFor` answers as soon as an update matches, without
// waiting a fixed time. When none ever does, the test's own time limit fails it
export function connectPlayer(auth) {
  const socket = openSocket(auth);
  const updates = [];
  let latest = null;
  socket.on(SOCKET_EVENTS.ROOM_UPDATED, (room) => {
    updates.push(room);
    // Like the real client: an older version never replaces a newer one
    if (!latest || room.version >= latest.version) latest = room;
  });

  const getRoom = () => latest;
  return {
    socket,
    updates,
    getRoom,
    waitFor: (matches) =>
      new Promise((resolve) => {
        const check = () => {
          if (!latest || !matches(latest)) return;
          socket.off(SOCKET_EVENTS.ROOM_UPDATED, check);
          resolve(getRoom());
        };
        socket.on(SOCKET_EVENTS.ROOM_UPDATED, check);
        check();
      }),
    send: (event, ...data) => socket.emitWithAck(event, ...data),
    move: (from, to, promotion) =>
      socket.emitWithAck(SOCKET_EVENTS.MOVE_MAKE, {
        from,
        to,
        promotion,
        moveCount: getRoom().game.moveCount,
      }),
  };
}

export async function createWaitingRoom() {
  const playerToken = createPlayerToken();
  const room = await createRoom("password-hash", hashToken(playerToken));
  return { room, creatorAuth: { roomId: room.id, playerToken } };
}

export async function createFullRoom() {
  const { room, creatorAuth } = await createWaitingRoom();
  const playerToken = createPlayerToken();
  const fullRoom = await joinRoom(room.id, hashToken(playerToken));
  return { room: fullRoom, creatorAuth, guestAuth: { roomId: room.id, playerToken } };
}

export const isEveryoneConnected = ({ connected }) => connected.white && connected.black;

// Two connected players. `prepare` may change the saved room first, such as the position
export async function startGame(prepare = async () => {}) {
  const { room, creatorAuth, guestAuth } = await createFullRoom();
  await prepare(room);
  const creator = connectPlayer(creatorAuth);
  const guest = connectPlayer(guestAuth);
  await Promise.all([creator, guest].map((player) => player.waitFor(isEveryoneConnected)));

  const isCreatorWhite = room.creator_color === "white";
  return {
    roomId: room.id,
    creator,
    guest,
    creatorAuth,
    guestAuth,
    white: isCreatorWhite ? creator : guest,
    black: isCreatorWhite ? guest : creator,
    whiteAuth: isCreatorWhite ? creatorAuth : guestAuth,
    blackAuth: isCreatorWhite ? guestAuth : creatorAuth,
  };
}

// Plays "e2e4 e7e5 ...", white first. After it, both players see the last position
export async function playMoves({ white, black }, moves) {
  const waitForBoth = (moveCount) => {
    const isPlayed = (room) => room.game.moveCount === moveCount;
    return Promise.all([white.waitFor(isPlayed), black.waitFor(isPlayed)]);
  };

  // An ack can arrive before the other player's update, so one of them may still be behind
  let moveCount = Math.max(white.getRoom().game.moveCount, black.getRoom().game.moveCount);
  await waitForBoth(moveCount);
  for (const move of moves.split(" ")) {
    const player = white.getRoom().game.turn === "white" ? white : black;
    const ack = await player.move(move.slice(0, 2), move.slice(2, 4));
    if (!ack.ok) throw new Error(`${move}: ${ack.error}`);
    moveCount += 1;
    await waitForBoth(moveCount);
  }
}
