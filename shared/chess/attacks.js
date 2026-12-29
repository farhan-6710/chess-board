import { PIECE_TYPES } from "./constants.js";
import { getOppositeColor, getPawnDirection, shiftSquare } from "./board.js";

// Each step is [files right, ranks up]
const STRAIGHT_STEPS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const DIAGONAL_STEPS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const ALL_STEPS = [...STRAIGHT_STEPS, ...DIAGONAL_STEPS];
const KNIGHT_STEPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];

// Bishops, rooks and queens repeat a step until something is in the way
const SLIDING_STEPS = {
  [PIECE_TYPES.BISHOP]: DIAGONAL_STEPS,
  [PIECE_TYPES.ROOK]: STRAIGHT_STEPS,
  [PIECE_TYPES.QUEEN]: ALL_STEPS,
};

function getSingleSteps(piece) {
  if (piece.type === PIECE_TYPES.KING) return ALL_STEPS;
  if (piece.type === PIECE_TYPES.KNIGHT) return KNIGHT_STEPS;
  const direction = getPawnDirection(piece.color);
  return [[-1, direction], [1, direction]];
}

// The empty squares in one direction, and the first occupied one
function getSquaresInLine(board, from, [fileStep, rankStep]) {
  const squares = [];
  let square = shiftSquare(from, fileStep, rankStep);
  while (square) {
    squares.push(square);
    if (board[square]) break;
    square = shiftSquare(square, fileStep, rankStep);
  }
  return squares;
}

// Includes squares held by the piece's own side: a king can't capture a protected piece
export function getAttackedSquares(board, from) {
  const piece = board[from];
  const slidingSteps = SLIDING_STEPS[piece.type];
  if (slidingSteps) return slidingSteps.flatMap((step) => getSquaresInLine(board, from, step));

  return getSingleSteps(piece)
    .map(([fileStep, rankStep]) => shiftSquare(from, fileStep, rankStep))
    .filter(Boolean);
}

// Pinned pieces count too: they still attack (FIDE 3.1.2)
export function isSquareAttacked(board, square, attackerColor) {
  return Object.keys(board).some(
    (from) =>
      board[from].color === attackerColor && getAttackedSquares(board, from).includes(square),
  );
}

export function isKingInCheck(board, color) {
  const kingSquare = Object.keys(board).find(
    (square) => board[square].type === PIECE_TYPES.KING && board[square].color === color,
  );
  return isSquareAttacked(board, kingSquare, getOppositeColor(color));
}
