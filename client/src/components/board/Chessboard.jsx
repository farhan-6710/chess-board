import { AnimatePresence } from "motion/react";
import { useRef, useState } from "react";
import { useBoardSelection } from "@/hooks/useBoardSelection";
import { getArrowTarget, getBoardRows } from "@/lib/boardSquares";
import { COLOR_NAMES, getAnnouncement } from "@/lib/gameText";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";
import { isInCheck } from "@shared/chess/rules";
import BoardPiece from "./BoardPiece";
import BoardSquare from "./BoardSquare";
import PromotionDialog from "./PromotionDialog";

// Shows `game` and reports moves. `orientation` is the colour at the bottom. `playableColor` is
// "white", "black", "both", or null to lock the board. It fills the width of its container
export default function Chessboard({ game, orientation = COLORS.WHITE, playableColor = null, onMove }) {
  const boardRef = useRef(null);
  const [focusedSquare, setFocusedSquare] = useState(orientation === COLORS.WHITE ? "e2" : "e7");
  const selection = useBoardSelection({ game, playableColor, onMove });

  const rows = getBoardRows(orientation);
  // Always in the same order, so React never moves a piece's element while it slides
  const pieces = Object.entries(game.board).toSorted(([, a], [, b]) => a.id.localeCompare(b.id));
  const isCheck = isInCheck(game, game.turn);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      selection.clearSelection();
      return;
    }
    const target = getArrowTarget(event.key, focusedSquare, orientation);
    if (!target) return;
    event.preventDefault();
    boardRef.current.querySelector(`[data-square="${target}"]`).focus();
  }

  function getSquareState(square, rowIndex, columnIndex) {
    const piece = game.board[square];
    return {
      piece,
      rankLabel: columnIndex === 0 ? square[1] : null,
      fileLabel: rowIndex === rows.length - 1 ? square[0] : null,
      isSelected: square === selection.selectedSquare,
      isLegalTarget: selection.legalMoves.some((move) => move.to === square),
      isLastMove: square === game.lastMove?.from || square === game.lastMove?.to,
      isInCheck: isCheck && piece?.type === PIECE_TYPES.KING && piece.color === game.turn,
      isPlayable: selection.isOwnPiece(square),
      isFocusTarget: square === focusedSquare,
    };
  }

  return (
    // While loading, Phantom draws the whole board as one block
    <div data-shimmer-no-children className="@container relative aspect-square w-full select-none">
      <div
        ref={boardRef}
        role="grid"
        aria-label={`Chessboard, ${COLOR_NAMES[orientation]} at the bottom`}
        aria-readonly={playableColor === null}
        onKeyDown={handleKeyDown}
        className="grid size-full grid-rows-8 sm:overflow-hidden sm:rounded-lg"
      >
        {rows.map((row, rowIndex) => (
          <div key={row[0][1]} role="row" className="grid grid-cols-8">
            {row.map((square, columnIndex) => (
              <BoardSquare
                key={square}
                square={square}
                {...getSquareState(square, rowIndex, columnIndex)}
                onChoose={selection.chooseSquare}
                onFocus={setFocusedSquare}
              />
            ))}
          </div>
        ))}
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <AnimatePresence initial={false}>
          {pieces.map(([square, piece]) => (
            <BoardPiece
              key={piece.id}
              piece={piece}
              square={square}
              orientation={orientation}
              isOnTop={square === game.lastMove?.to}
            />
          ))}
        </AnimatePresence>
      </div>

      <p role="status" className="sr-only">
        {getAnnouncement(game)}
      </p>

      <PromotionDialog
        moves={selection.promotionMoves}
        color={game.turn}
        onChoose={selection.playMove}
        onCancel={selection.cancelPromotion}
      />
    </div>
  );
}
