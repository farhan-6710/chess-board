import { isDarkSquare } from "@/lib/boardSquares";
import { cn } from "@/lib/utils";

function getLabel({ square, piece, isLegalTarget, isLastMove, isInCheck }) {
  const parts = [square];
  if (piece) parts.push(`${piece.color} ${piece.type}`);
  if (isInCheck) parts.push("in check");
  // En passant captures on an empty square, so it reads as a legal move
  if (isLegalTarget) parts.push(piece ? "legal capture" : "legal move");
  if (isLastMove) parts.push("last move");
  return parts.join(", ");
}

// Pieces are drawn by BoardPiece in a layer above, so they can slide between squares
export default function BoardSquare(props) {
  const { square, piece, rankLabel, fileLabel, onChoose, onFocus } = props;
  const { isSelected, isLegalTarget, isLastMove, isInCheck, isPlayable, isFocusTarget } = props;

  return (
    <button
      type="button"
      role="gridcell"
      data-square={square}
      aria-label={getLabel(props)}
      aria-selected={isSelected}
      tabIndex={isFocusTarget ? 0 : -1}
      onClick={() => onChoose(square)}
      onFocus={() => onFocus(square)}
      className={cn(
        "group relative touch-manipulation outline-none",
        isDarkSquare(square) ? "bg-board-dark" : "bg-board-light",
        isPlayable || isLegalTarget ? "cursor-pointer" : "cursor-default",
      )}
    >
      {isLastMove && <span className="absolute inset-0 bg-board-last-move" />}
      {isSelected && <span className="absolute inset-0 bg-board-selected" />}
      {isInCheck && <span className="check-glow absolute inset-0" />}

      {rankLabel && <Coordinate className="top-[4%] left-[6%]">{rankLabel}</Coordinate>}
      {fileLabel && <Coordinate className="right-[6%] bottom-[3%]">{fileLabel}</Coordinate>}

      {isLegalTarget && !piece && (
        <span className="absolute inset-[36%] rounded-full bg-board-dot transition-transform group-hover:scale-140" />
      )}
      {isLegalTarget && piece && (
        <span className="absolute inset-[3%] rounded-full border-[length:1.1cqw] border-board-dot group-hover:border-board-ink" />
      )}

      <span className="absolute inset-0 hidden border-3 border-board-ink outline-2 -outline-offset-5 outline-board-light group-focus-visible:block" />
    </button>
  );
}

function Coordinate({ className, children }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute text-[length:max(0.5625rem,1.9cqw)] leading-none font-semibold text-board-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
