import PieceIcon from "@/components/pieces/PieceIcon";
import { cn } from "@/lib/utils";
import { PIECE_TYPES } from "@shared/chess/constants";
import { getOppositeColor } from "@shared/chess/rules";
import LostPieces from "./LostPieces";

// One player and the pieces they have taken. `detail` is a short note after the name, such as "Away"
export default function PlayerBar({ game, color, name, detail }) {
  const isTurn = !game.result && game.turn === color;

  return (
    <div className="flex h-full items-center gap-3 px-(--side-padding) panel:items-start">
      <span
        data-shimmer-no-children
        className={cn(
          "size-9 shrink-0 rounded-md bg-board-dark transition-shadow panel:size-12",
          isTurn && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        )}
      >
        <PieceIcon type={PIECE_TYPES.KING} color={color} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 panel:h-12">
          <p className="min-w-0 truncate leading-tight">
            <span className="font-heading text-lg font-semibold panel:text-xl">{name}</span>{" "}
            {detail && <span className="ml-1 text-muted-foreground">{detail}</span>}
          </p>
          {isTurn && (
            <span className="shrink-0 animate-in rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground duration-300 zoom-in-75 fade-in-0 sm:portrait:py-1 panel:py-1">
              Turn
            </span>
          )}
        </div>
        <LostPieces game={game} color={getOppositeColor(color)} />
      </div>
    </div>
  );
}
