import PieceIcon from "@/components/pieces/PieceIcon";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { focusBoard } from "@/lib/focusBoard";
import { getResultReason, getResultTitle } from "@/lib/gameText";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";

// Not a button, so an Enter still held down from the last move doesn't press it
function focusDialog(event) {
  event.preventDefault();
  event.currentTarget.focus();
}

// `note` is an extra line, such as "Your opponent wants a rematch"
export default function GameOverDialog(props) {
  const { result, viewerColor = null, isOpen, onOpenChange, note } = props;
  const { playAgainLabel = "Play again", onPlayAgain, isPlayAgainDisabled, onHome } = props;
  const kings = result.winner ? [result.winner] : [COLORS.WHITE, COLORS.BLACK];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={focusDialog}
        onCloseAutoFocus={focusBoard}
        className="justify-items-center gap-5 p-6 text-center"
      >
        <div className="reveal-rise flex">
          {kings.map((color) => (
            <span key={color} className="size-24 bg-board-dark first:rounded-l-lg last:rounded-r-lg even:bg-board-light">
              <PieceIcon type={PIECE_TYPES.KING} color={color} />
            </span>
          ))}
        </div>
        <DialogHeader>
          <DialogTitle className="text-4xl font-bold">{getResultTitle(result, viewerColor)}</DialogTitle>
          <DialogDescription className="text-base text-pretty">{getResultReason(result)}</DialogDescription>
          {note && <p className="text-base font-medium">{note}</p>}
        </DialogHeader>
        <div className="grid w-full grid-cols-2 gap-3">
          <Button variant="outline" onClick={onHome}>
            Home
          </Button>
          <Button onClick={onPlayAgain} disabled={isPlayAgainDisabled}>
            {playAgainLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
