import { cn } from "@/lib/utils";
import { PIECE_TYPES } from "@shared/chess/constants";
import Bishop from "./Bishop";
import King from "./King";
import Knight from "./Knight";
import Pawn from "./Pawn";
import Queen from "./Queen";
import Rook from "./Rook";

const PIECE_SHAPES = {
  [PIECE_TYPES.KING]: King,
  [PIECE_TYPES.QUEEN]: Queen,
  [PIECE_TYPES.ROOK]: Rook,
  [PIECE_TYPES.BISHOP]: Bishop,
  [PIECE_TYPES.KNIGHT]: Knight,
  [PIECE_TYPES.PAWN]: Pawn,
};

// Decorative: the square, button or text around it names the piece
export default function PieceIcon({ type, color, className }) {
  const Shape = PIECE_SHAPES[type];

  return (
    <svg viewBox="0 0 45 45" aria-hidden="true" data-color={color} className={cn("piece", className)}>
      <Shape />
    </svg>
  );
}
