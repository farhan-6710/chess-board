import { getSeatColor } from "../game/seats.js";

const NOBODY_CONNECTED = { white: false, black: false };

// Turns a database row into the RoomState for one player. `seat` is "creator" or "guest".
// Fields are listed one by one so that the hashes in the row never reach a browser
export function toRoomState(room, seat, connected = NOBODY_CONNECTED) {
  return {
    roomId: room.id,
    yourColor: getSeatColor(room, seat),
    opponentJoined: seat === "guest" || room.guest_token_hash !== null,
    connected,
    game: room.game,
    drawOfferedBy: room.draw_offered_by,
    rematchRequestedBy: room.rematch_requested_by,
    version: room.version,
  };
}
