import { COLORS, GAME_END_REASON, PIECE_TYPES } from "@shared/chess/constants";
import { getOppositeColor, isInCheck } from "@shared/chess/rules";

export const COLOR_NAMES = {
  [COLORS.WHITE]: "White",
  [COLORS.BLACK]: "Black",
};

// `viewerColor` is the player reading it online, or null when both share the screen
export function getResultTitle(result, viewerColor = null) {
  if (!result.winner) return "It's a draw";
  if (!viewerColor) return `${COLOR_NAMES[result.winner]} wins`;
  return result.winner === viewerColor ? "You win" : "You lose";
}

// Resignation and abandonment can be a draw, when the other side has only a king
export function getResultReason({ winner, reason }) {
  const loserName = winner && COLOR_NAMES[getOppositeColor(winner)];

  switch (reason) {
    case GAME_END_REASON.CHECKMATE:
      return `Checkmate. ${loserName}'s king has no way out.`;
    case GAME_END_REASON.RESIGNATION:
      return winner ? `${loserName} resigned.` : "A player resigned, but a lone king can't win.";
    case GAME_END_REASON.ABANDONMENT:
      return winner ? `${loserName} left the game.` : "A player left, but a lone king can't win.";
    case GAME_END_REASON.STALEMATE:
      return "Stalemate. The player to move has no legal move and isn't in check.";
    case GAME_END_REASON.DEAD_POSITION:
      return "Neither side has enough pieces left to give checkmate.";
    case GAME_END_REASON.AGREEMENT:
      return "Both players agreed to a draw.";
    case GAME_END_REASON.THREEFOLD_REPETITION:
      return "The same position came up three times.";
    case GAME_END_REASON.FIVEFOLD_REPETITION:
      return "The same position came up five times.";
    case GAME_END_REASON.FIFTY_MOVES:
      return "Fifty moves each without a capture or a pawn move.";
    case GAME_END_REASON.SEVENTY_FIVE_MOVES:
      return "Seventy-five moves each without a capture or a pawn move.";
    default:
      return "The game is over.";
  }
}

function describeLastMove({ board, lastMove }) {
  const { from, to, promotion } = lastMove;
  const piece = board[to];
  const colorName = COLOR_NAMES[piece.color];

  // Only castling moves a king two files
  const isCastling = piece.type === PIECE_TYPES.KING && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) === 2;
  if (isCastling) return `${colorName} castles, king to ${to}.`;
  if (promotion) return `${colorName} pawn ${from} to ${to}, becomes a ${promotion}.`;
  return `${colorName} ${piece.type} ${from} to ${to}.`;
}

// What a screen reader says after every change: the move, then the result or whose turn it is
export function getAnnouncement(game) {
  const move = game.lastMove ? describeLastMove(game) : "";
  if (game.result) return `${move} ${getResultTitle(game.result)}. ${getResultReason(game.result)}`;
  const check = isInCheck(game, game.turn) ? "Check." : "";
  return `${move} ${check} ${COLOR_NAMES[game.turn]} to move.`;
}
