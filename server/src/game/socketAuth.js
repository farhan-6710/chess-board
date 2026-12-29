import { parseRoomId } from "../rooms/credentials.js";
import { findRoom, findSeat } from "../rooms/roomQueries.js";

// The client reads `status` in the "connect_error" event. It means the same as in the HTTP API:
// 404 no such room, 401 no seat in it, 500 our fault, so the player must keep the seat
function createAuthError(status, message) {
  return Object.assign(new Error(message), { data: { status } });
}

// Socket.IO runs this before every connection. Calling next with an error refuses it
export async function authenticateSocket(socket, next) {
  try {
    const { roomId: typedRoomId, playerToken } = socket.handshake.auth ?? {};
    const roomId = parseRoomId(typedRoomId);
    const room = roomId && (await findRoom(roomId));
    if (!room) return next(createAuthError(404, "Room not found"));

    const seat = findSeat(room, playerToken);
    if (!seat) return next(createAuthError(401, "You don't have a seat in this room"));

    // Never the colour, because a rematch swaps colours
    socket.data = { roomId, seat };
    next();
  } catch (error) {
    console.error("Checking a connection failed:", error);
    next(createAuthError(500, "Internal server error"));
  }
}
