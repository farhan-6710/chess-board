import { COLORS, PIECE_TYPES } from "./constants.js";

const FILES = "abcdefgh";
const RANKS = "12345678";

const BACK_RANK = [
  PIECE_TYPES.ROOK,
  PIECE_TYPES.KNIGHT,
  PIECE_TYPES.BISHOP,
  PIECE_TYPES.QUEEN,
  PIECE_TYPES.KING,
  PIECE_TYPES.BISHOP,
  PIECE_TYPES.KNIGHT,
  PIECE_TYPES.ROOK,
];

export const ALL_SQUARES = [...RANKS].flatMap((rank) => [...FILES].map((file) => file + rank));

const SQUARE_NAMES = new Set(ALL_SQUARES);

// Safe with any value, so also with names such as "constructor"
export function isSquare(value) {
  return SQUARE_NAMES.has(value);
}

export function createPiece(color, type, square) {
  return { id: `${color}-${type}-${square}`, type, color };
}

export function createStartingBoard() {
  const board = {};
  [...FILES].forEach((file, index) => {
    board[`${file}1`] = createPiece(COLORS.WHITE, BACK_RANK[index], `${file}1`);
    board[`${file}2`] = createPiece(COLORS.WHITE, PIECE_TYPES.PAWN, `${file}2`);
    board[`${file}7`] = createPiece(COLORS.BLACK, PIECE_TYPES.PAWN, `${file}7`);
    board[`${file}8`] = createPiece(COLORS.BLACK, BACK_RANK[index], `${file}8`);
  });
  return board;
}

// The square a number of files right and ranks up, or null when it is off the board
export function shiftSquare(square, fileStep, rankStep) {
  const file = FILES[FILES.indexOf(square[0]) + fileStep];
  const rank = RANKS[RANKS.indexOf(square[1]) + rankStep];
  return file && rank ? file + rank : null;
}

export function isLightSquare(square) {
  return (FILES.indexOf(square[0]) + RANKS.indexOf(square[1])) % 2 === 1;
}

export function getOppositeColor(color) {
  return color === COLORS.WHITE ? COLORS.BLACK : COLORS.WHITE;
}

// White pawns move up the ranks, black pawns move down
export function getPawnDirection(color) {
  return color === COLORS.WHITE ? 1 : -1;
}
