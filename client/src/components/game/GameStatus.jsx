import { TriangleAlertIcon } from "lucide-react";
import { COLOR_NAMES, getResultReason, getResultTitle } from "@/lib/gameText";
import { isInCheck } from "@shared/chess/rules";

function getTurnText(turn, viewerColor) {
  if (!viewerColor) return `${COLOR_NAMES[turn]} to move`;
  return turn === viewerColor ? "Your move" : "Opponent's move";
}

// `viewerColor` is your colour online, or null when both players share the screen.
// Chessboard announces every change to screen readers, so this stays silent
export default function GameStatus({ game, viewerColor = null }) {
  if (game.result) {
    return (
      <div>
        <p className="font-heading text-lg leading-tight font-semibold sm:text-xl lg:text-3xl">{getResultTitle(game.result, viewerColor)}</p>
        <p className="mt-2 text-pretty text-muted-foreground max-lg:hidden">{getResultReason(game.result)}</p>
      </div>
    );
  }

  const turnText = getTurnText(game.turn, viewerColor);
  if (!isInCheck(game, game.turn)) {
    return <p className="font-heading text-lg leading-tight font-semibold sm:text-xl lg:text-3xl">{turnText}</p>;
  }

  return (
    <div
      key={game.moveCount}
      className="flex animate-in items-center gap-2.5 rounded-lg border-2 border-destructive bg-destructive/10 px-3 py-1.5 zoom-in-90 fade-in-0 lg:px-4 lg:py-3"
    >
      <TriangleAlertIcon className="size-6 shrink-0 text-destructive lg:size-8" />
      <p className="leading-tight">
        <span className="block font-heading text-lg font-bold text-destructive lg:text-3xl">Check</span>
        <span className="block text-sm lg:text-base">{turnText}</span>
      </p>
    </div>
  );
}
