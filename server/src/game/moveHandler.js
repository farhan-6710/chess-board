import { applyMove } from "../../../shared/chess/rules.js";

// How all handlers work is explained in gameSockets.js

export function makeMove({ room, color, data }) {
  if (!room.guest_token_hash) return { error: "Your opponent hasn't joined yet" };
  if (room.game.result) return { error: "The game is over" };
  if (room.game.turn !== color) return { error: "It isn't your turn" };
  // A move sent twice, or made on an old position
  if (data?.moveCount !== room.game.moveCount) return { error: "The board has changed" };

  const game = applyMove(room.game, data);
  if (!game) return { error: "That move isn't allowed" };

  // Your own draw offer stays open after your move. The opponent's is answered by it
  const isOfferOpen = room.draw_offered_by === color && !game.result;
  return { changes: { game, draw_offered_by: isOfferOpen ? color : null } };
}
