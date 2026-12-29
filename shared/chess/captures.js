import { createStartingBoard } from "./board.js";
import { PIECE_TYPES } from "./constants.js";

const STRONGEST_FIRST = [
  PIECE_TYPES.QUEEN,
  PIECE_TYPES.ROOK,
  PIECE_TYPES.BISHOP,
  PIECE_TYPES.KNIGHT,
  PIECE_TYPES.PAWN,
];

// The pieces `color` has lost, as [{ type, count }]. A piece keeps its id when it is promoted, so a
// promoted pawn is not lost, and counts as a pawn once it is captured
export function getLostPieces(game, color) {
  const idsOnBoard = new Set(Object.values(game.board).map((piece) => piece.id));
  const lostPieces = Object.values(createStartingBoard()).filter(
    (piece) => piece.color === color && !idsOnBoard.has(piece.id),
  );
  return STRONGEST_FIRST.map((type) => ({
    type,
    count: lostPieces.filter((piece) => piece.type === type).length,
  })).filter(({ count }) => count > 0);
}
