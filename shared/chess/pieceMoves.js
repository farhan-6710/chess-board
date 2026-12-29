import { COLORS, PIECE_TYPES } from "./constants.js";
import { getPawnDirection, shiftSquare } from "./board.js";
import { getAttackedSquares } from "./attacks.js";

function getPawnStartRank(color) {
  return color === COLORS.WHITE ? "2" : "7";
}

function getPawnAdvances(board, from) {
  const { color } = board[from];
  const direction = getPawnDirection(color);

  const oneStep = shiftSquare(from, 0, direction);
  if (!oneStep || board[oneStep]) return [];
  if (from[1] !== getPawnStartRank(color)) return [oneStep];

  const twoSteps = shiftSquare(from, 0, direction * 2);
  return board[twoSteps] ? [oneStep] : [oneStep, twoSteps];
}

// Where a piece can go, before castling, en passant and king safety
export function getPieceTargets(board, from) {
  const piece = board[from];
  const attackedSquares = getAttackedSquares(board, from);

  if (piece.type === PIECE_TYPES.PAWN) {
    const captures = attackedSquares.filter((to) => board[to] && board[to].color !== piece.color);
    return [...getPawnAdvances(board, from), ...captures];
  }
  return attackedSquares.filter((to) => board[to]?.color !== piece.color);
}

// The square a pawn skips when it moves two squares, otherwise null
export function getSkippedSquare(piece, { from, to }) {
  const isDoubleStep = piece.type === PIECE_TYPES.PAWN && Math.abs(to[1] - from[1]) === 2;
  return isDoubleStep ? shiftSquare(from, 0, getPawnDirection(piece.color)) : null;
}

export function isPromotion(piece, to) {
  return piece.type === PIECE_TYPES.PAWN && (to[1] === "1" || to[1] === "8");
}
