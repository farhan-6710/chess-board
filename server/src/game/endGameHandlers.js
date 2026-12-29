import { GAME_END_REASON } from "../../../shared/chess/constants.js";
import { createGame, endGameAsLoss, getOppositeColor } from "../../../shared/chess/rules.js";

// How all handlers work is explained in gameSockets.js

function endAsLoss(room, loser, reason) {
  if (!room.guest_token_hash) return { error: "Your opponent hasn't joined yet" };
  const game = endGameAsLoss(room.game, loser, reason);
  if (!game) return { error: "The game is over" };
  return { changes: { game, draw_offered_by: null } };
}

export function resign({ room, color }) {
  return endAsLoss(room, color, GAME_END_REASON.RESIGNATION);
}

export function claimWin({ room, color, isOpponentGone }) {
  if (!isOpponentGone) return { error: "Your opponent hasn't been away long enough" };
  return endAsLoss(room, getOppositeColor(color), GAME_END_REASON.ABANDONMENT);
}

// The first request is saved. The other player's request starts the new game
export function requestRematch({ room, color, isEveryoneConnected }) {
  if (!room.game.result) return { error: "The game isn't over yet" };
  if (!isEveryoneConnected) return { error: "Your opponent isn't here" };
  // Asking again changes nothing
  if (room.rematch_requested_by === color) return {};
  if (!room.rematch_requested_by) return { changes: { rematch_requested_by: color } };

  return {
    changes: {
      game: createGame(),
      creator_color: getOppositeColor(room.creator_color),
      draw_offered_by: null,
      rematch_requested_by: null,
    },
  };
}
