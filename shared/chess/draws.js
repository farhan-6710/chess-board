import { COLORS, GAME_END_REASON, PIECE_TYPES } from "./constants.js";
import { ALL_SQUARES, isLightSquare } from "./board.js";
import { hasLegalEnPassant } from "./specialMoves.js";

// `halfmoveClock` counts single moves, so 50 moves by each side is 100
const FIFTY_MOVES_CLOCK = 100;
const SEVENTY_FIVE_MOVES_CLOCK = 150;

const PIECE_LETTERS = {
  [PIECE_TYPES.KING]: "k",
  [PIECE_TYPES.QUEEN]: "q",
  [PIECE_TYPES.ROOK]: "r",
  [PIECE_TYPES.BISHOP]: "b",
  [PIECE_TYPES.KNIGHT]: "n",
  [PIECE_TYPES.PAWN]: "p",
};

function getPieceLetter(piece) {
  if (!piece) return "-";
  const letter = PIECE_LETTERS[piece.type];
  return piece.color === COLORS.WHITE ? letter.toUpperCase() : letter;
}

// Two positions are the same when their keys are equal (FIDE 9.2.3)
export function getPositionKey(position) {
  const { board, turn, castlingRights, enPassantTarget } = position;
  const pieces = ALL_SQUARES.map((square) => getPieceLetter(board[square])).join("");
  const { white, black } = castlingRights;
  const castling = [white.kingside, white.queenside, black.kingside, black.queenside]
    .map((right) => (right ? "1" : "0"))
    .join("");
  const enPassant = hasLegalEnPassant(position) ? enPassantTarget : "-";
  return `${pieces} ${turn} ${castling} ${enPassant}`;
}

function getRepetitions(game) {
  return game.positionCounts[getPositionKey(game)] ?? 0;
}

// Only the cases listed under "Limits" in docs/CHESS_RULES.md
function isDeadPosition(board) {
  const squares = Object.keys(board).filter((square) => board[square].type !== PIECE_TYPES.KING);
  if (squares.length === 0) return true;
  if (squares.length === 1 && board[squares[0]].type === PIECE_TYPES.KNIGHT) return true;

  const onlyBishops = squares.every((square) => board[square].type === PIECE_TYPES.BISHOP);
  const isFirstLight = isLightSquare(squares[0]);
  return onlyBishops && squares.every((square) => isLightSquare(square) === isFirstLight);
}

export function getAutomaticDrawReason(game) {
  if (isDeadPosition(game.board)) return GAME_END_REASON.DEAD_POSITION;
  if (getRepetitions(game) >= 5) return GAME_END_REASON.FIVEFOLD_REPETITION;
  if (game.halfmoveClock >= SEVENTY_FIVE_MOVES_CLOCK) return GAME_END_REASON.SEVENTY_FIVE_MOVES;
  return null;
}

export function getClaimableDrawReason(game) {
  if (getRepetitions(game) >= 3) return GAME_END_REASON.THREEFOLD_REPETITION;
  if (game.halfmoveClock >= FIFTY_MOVES_CLOCK) return GAME_END_REASON.FIFTY_MOVES;
  return null;
}
