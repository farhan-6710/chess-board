import { SOCKET_EVENTS } from "../../../shared/socketEvents.js";
import { findRoom, saveRoom } from "../rooms/roomQueries.js";
import { claimDrawByRule, offerDraw, respondToDraw } from "./drawHandlers.js";
import { claimWin, requestRematch, resign } from "./endGameHandlers.js";
import { makeMove } from "./moveHandler.js";
import {
  isOpponentGone,
  isSeatConnected,
  markConnected,
  markDisconnected,
  startPresence,
} from "./presence.js";
import { getOtherSeat, getSeatColor } from "./seats.js";
import { sendLatestRoom, sendRoom } from "./sendRoom.js";
import { authenticateSocket } from "./socketAuth.js";

// A handler looks at the room and decides. It never saves or sends anything itself. It returns
// - { error: "message" }: refused
// - { changes: { game, ... } }: the columns to save
// - {}: fine, but nothing to change
const HANDLERS = {
  [SOCKET_EVENTS.MOVE_MAKE]: makeMove,
  [SOCKET_EVENTS.DRAW_CLAIM]: claimDrawByRule,
  [SOCKET_EVENTS.DRAW_OFFER]: offerDraw,
  [SOCKET_EVENTS.DRAW_RESPOND]: respondToDraw,
  [SOCKET_EVENTS.GAME_RESIGN]: resign,
  [SOCKET_EVENTS.GAME_CLAIM_WIN]: claimWin,
  [SOCKET_EVENTS.GAME_REMATCH]: requestRematch,
};

// Reads the room, lets the handler decide, saves and sends the result. Returns the Ack
async function runHandler(io, socket, handler, data) {
  const { roomId, seat } = socket.data;
  const room = await findRoom(roomId);
  if (!room) return { ok: false, error: "This room no longer exists" };

  const { error, changes } = handler({
    room,
    data,
    color: getSeatColor(room, seat),
    isOpponentGone: isOpponentGone(io, roomId, seat),
    isEveryoneConnected: isSeatConnected(io, roomId, getOtherSeat(seat)),
  });
  if (error) return { ok: false, error };
  if (!changes) return { ok: true };

  const savedRoom = await saveRoom({ ...room, ...changes });
  // Another event was saved after this one read the room
  if (!savedRoom) return { ok: false, error: "The game has just changed. Try again" };

  sendRoom(io, savedRoom);
  return { ok: true };
}

// `args` is whatever the client sent: usually [data, ack] or [ack], but it can be anything
async function answerEvent(io, socket, event, args) {
  const ack = args.findLast((arg) => typeof arg === "function");
  const data = args.find((arg) => typeof arg !== "function");
  const answer = await runHandler(io, socket, HANDLERS[event], data).catch((error) => {
    console.error(`Handling ${event} failed:`, error);
    return { ok: false, error: "Something went wrong. Try again" };
  });
  ack?.(answer);
}

function handleConnection(io, socket) {
  const { roomId, seat } = socket.data;

  // Before anything slow, so no early event is missed
  for (const event of Object.keys(HANDLERS)) {
    socket.on(event, (...args) => answerEvent(io, socket, event, args));
  }

  // By now the socket has already left the room
  socket.on("disconnect", () => {
    if (!isSeatConnected(io, roomId, seat)) markDisconnected(roomId, seat);
    sendLatestRoom(io, roomId);
  });

  socket.join(roomId);
  markConnected(roomId, seat);
  sendLatestRoom(io, roomId);
}

export function startGameSockets(io, claimWinDelayMs) {
  startPresence(claimWinDelayMs);
  io.use(authenticateSocket);
  io.on("connection", (socket) => handleConnection(io, socket));
}
