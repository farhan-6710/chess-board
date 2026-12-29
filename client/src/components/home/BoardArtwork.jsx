import PieceIcon from "@/components/pieces/PieceIcon";
import { getBoardRows, isDarkSquare } from "@/lib/boardSquares";
import { cn } from "@/lib/utils";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";

const { KING, QUEEN, ROOK, BISHOP, KNIGHT, PAWN } = PIECE_TYPES;

// The Italian Game with both sides castled: a real position, seen from White's side
const WHITE_PIECES = {
  a1: ROOK, b1: KNIGHT, c1: BISHOP, d1: QUEEN, f1: ROOK, g1: KING, c4: BISHOP, f3: KNIGHT,
  a2: PAWN, b2: PAWN, c3: PAWN, d3: PAWN, e4: PAWN, f2: PAWN, g2: PAWN, h2: PAWN,
};
const BLACK_PIECES = {
  a8: ROOK, c8: BISHOP, d8: QUEEN, f8: ROOK, g8: KING, c5: BISHOP, c6: KNIGHT, f6: KNIGHT,
  a7: PAWN, b7: PAWN, c7: PAWN, d6: PAWN, e5: PAWN, f7: PAWN, g7: PAWN, h7: PAWN,
};
const LAST_MOVE = ["d2", "d3"];

function ArtworkPiece({ square }) {
  if (WHITE_PIECES[square]) return <PieceIcon type={WHITE_PIECES[square]} color={COLORS.WHITE} />;
  if (BLACK_PIECES[square]) return <PieceIcon type={BLACK_PIECES[square]} color={COLORS.BLACK} />;
  return null;
}

export default function BoardArtwork({ className }) {
  return (
    <div aria-hidden="true" className={cn("grid aspect-square grid-cols-8 overflow-hidden rounded-xl", className)}>
      {getBoardRows(COLORS.WHITE)
        .flat()
        .map((square) => (
          <div key={square} className={isDarkSquare(square) ? "bg-board-dark" : "bg-board-light"}>
            <div className={cn("size-full", LAST_MOVE.includes(square) && "bg-board-last-move")}>
              <ArtworkPiece square={square} />
            </div>
          </div>
        ))}
    </div>
  );
}
