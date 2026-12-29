import { agreeDraw, claimDraw } from "../../../shared/chess/rules.js";

// How all handlers work is explained in gameSockets.js

export function claimDrawByRule({ room, color }) {
  if (room.game.result) return { error: "The game is over" };
  if (room.game.turn !== color) return { error: "You can claim a draw only on your turn" };

  const game = claimDraw(room.game);
  if (!game) return { error: "There is no draw to claim" };
  return { changes: { game, draw_offered_by: null } };
}

export function offerDraw({ room, color }) {
  if (room.game.result) return { error: "The game is over" };
  if (room.draw_offered_by) return { error: "A draw has already been offered" };
  // The rules decide when a draw can be agreed
  if (!agreeDraw(room.game)) return { error: "You can offer a draw after both sides have moved" };
  return { changes: { draw_offered_by: color } };
}

export function respondToDraw({ room, color, data }) {
  if (typeof data?.accept !== "boolean") return { error: "Invalid answer" };
  if (!room.draw_offered_by || room.draw_offered_by === color) {
    return { error: "There is no draw offer to answer" };
  }
  if (!data.accept) return { changes: { draw_offered_by: null } };

  const game = agreeDraw(room.game);
  if (!game) return { error: "The game can't end in a draw now" };
  return { changes: { game, draw_offered_by: null } };
}
