import PieceIcon from "@/components/pieces/PieceIcon";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { focusBoard } from "@/lib/focusBoard";

// Open while there are promotion moves to choose from
export default function PromotionDialog({ moves, color, onChoose, onCancel }) {
  return (
    <Dialog open={moves.length > 0} onOpenChange={(isOpen) => !isOpen && onCancel()}>
      <DialogContent onCloseAutoFocus={focusBoard}>
        <DialogHeader>
          <DialogTitle className="text-xl">Promote your pawn</DialogTitle>
          <DialogDescription>Choose the piece it becomes.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-4 gap-2">
          {moves.map((move) => (
            <button
              key={move.promotion}
              type="button"
              onClick={() => onChoose(move)}
              className="cursor-pointer rounded-lg bg-board-dark pb-1.5 text-sm font-medium text-board-ink capitalize outline-none hover:bg-board-light focus-visible:bg-board-light focus-visible:ring-3 focus-visible:ring-ring"
            >
              <PieceIcon type={move.promotion} color={color} />
              {move.promotion}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
