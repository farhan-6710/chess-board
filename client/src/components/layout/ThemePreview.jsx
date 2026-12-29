import PieceIcon from "@/components/pieces/PieceIcon";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";

const PREVIEW_PIECES = [
  { type: PIECE_TYPES.KNIGHT, color: COLORS.BLACK },
  { type: PIECE_TYPES.QUEEN, color: COLORS.BLACK },
  { type: PIECE_TYPES.KING, color: COLORS.BLACK },
  { type: PIECE_TYPES.PAWN, color: COLORS.BLACK },
  { type: PIECE_TYPES.PAWN, color: COLORS.WHITE },
  { type: PIECE_TYPES.KING, color: COLORS.WHITE },
  { type: PIECE_TYPES.QUEEN, color: COLORS.WHITE },
  { type: PIECE_TYPES.KNIGHT, color: COLORS.WHITE },
];
const COLUMNS = 4;

// Uses the theme tokens on <html>, so it changes with every choice
export default function ThemePreview() {
  return (
    <div aria-hidden="true" className="grid grid-cols-4 overflow-hidden rounded-lg">
      {PREVIEW_PIECES.map((piece, index) => {
        const isDark = (index + Math.floor(index / COLUMNS)) % 2 === 1;
        return (
          <div key={index} className={isDark ? "bg-board-dark" : "bg-board-light"}>
            <PieceIcon {...piece} />
          </div>
        );
      })}
    </div>
  );
}
