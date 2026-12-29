import { SOCKET_EVENTS } from "../../../shared/socketEvents.js";
import { findRoom } from "../rooms/roomQueries.js";
import { toRoomState } from "../rooms/toRoomState.js";
import { getConnectedColors, getRoomSockets } from "./presence.js";

// Sends a saved row to everyone in the room, each from their own seat.
// Presence is read here, at the last moment. Clients ignore older versions, so whichever
// update arrives last, everyone ends with the newest game and the newest presence
export function sendRoom(io, room) {
  const connected = getConnectedColors(io, room);
  for (const socket of getRoomSockets(io, room.id)) {
    socket.emit(SOCKET_EVENTS.ROOM_UPDATED, toRoomState(room, socket.data.seat, connected));
  }
}

// After someone connects or disconnects: reads the room and sends it
export async function sendLatestRoom(io, roomId) {
  if (getRoomSockets(io, roomId).length === 0) return;
  try {
    const room = await findRoom(roomId);
    if (room) sendRoom(io, room);
  } catch (error) {
    console.error("Sending a room failed:", error);
    // Nobody got the update. Closing the connections makes the clients connect again and get it
    for (const socket of getRoomSockets(io, roomId)) socket.conn.close();
  }
}
