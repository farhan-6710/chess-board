import { CLAIM_WIN_DELAY_MS } from "../../../shared/roomLimits.js";
import { getOtherSeat, getSeatColor } from "./seats.js";

// When each empty seat lost its last connection, such as "K7M2QX:guest" → 1790000000000
const disconnectedAt = new Map();
let serverStartedAt = Date.now();
let claimWinDelay = CLAIM_WIN_DELAY_MS;

const getKey = (roomId, seat) => `${roomId}:${seat}`;

// Called once when the server starts. Tests pass a shorter delay
export function startPresence(claimWinDelayMs = CLAIM_WIN_DELAY_MS) {
  disconnectedAt.clear();
  serverStartedAt = Date.now();
  claimWinDelay = claimWinDelayMs;
}

// The live connections of a room. Two tabs of one player are two sockets with the same seat
export function getRoomSockets(io, roomId) {
  const socketIds = io.sockets.adapter.rooms.get(roomId) ?? [];
  return [...socketIds].map((id) => io.sockets.sockets.get(id)).filter(Boolean);
}

export const isSeatConnected = (io, roomId, seat) =>
  getRoomSockets(io, roomId).some((socket) => socket.data.seat === seat);

// { white: true, black: false }
export function getConnectedColors(io, room) {
  return {
    [getSeatColor(room, "creator")]: isSeatConnected(io, room.id, "creator"),
    [getSeatColor(room, "guest")]: isSeatConnected(io, room.id, "guest"),
  };
}

export function markConnected(roomId, seat) {
  disconnectedAt.delete(getKey(roomId, seat));
}

export function markDisconnected(roomId, seat) {
  const now = Date.now();
  // Times older than the delay can go, so the map stays small. Without a time, the server's
  // start counts, which is even longer ago: the win can still be claimed
  for (const [key, time] of disconnectedAt) {
    if (now - time >= claimWinDelay) disconnectedAt.delete(key);
  }
  disconnectedAt.set(getKey(roomId, seat), now);
}

// Has the other player been away long enough to claim the win?
export function isOpponentGone(io, roomId, seat) {
  const opponentSeat = getOtherSeat(seat);
  if (isSeatConnected(io, roomId, opponentSeat)) return false;
  const goneSince = disconnectedAt.get(getKey(roomId, opponentSeat)) ?? serverStartedAt;
  return Date.now() - goneSince >= claimWinDelay;
}
