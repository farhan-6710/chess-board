import PieceIcon from "@/components/pieces/PieceIcon";
import { cn } from "@/lib/utils";
import { PIECE_TYPES } from "@shared/chess/constants";

// `detail` is a short note after the name, such as "Black" or "Away"
export default function PlayerBar({ name, detail, color, isTurn }) {
  return (
    <div className="flex h-full items-center gap-3 px-(--side-padding)">
      <span
        data-shimmer-no-children
        className={cn(
          "size-9 shrink-0 rounded-md bg-board-dark transition-shadow lg:size-12",
          isTurn && "ring-2 ring-primary ring-offset-2 ring-offset-background",
        )}
      >
        <PieceIcon type={PIECE_TYPES.KING} color={color} />
      </span>
      <p className="min-w-0 flex-1 truncate leading-tight">
        <span className="font-heading text-lg font-semibold">{name}</span>{" "}
        {detail && <span className="ml-1 text-muted-foreground">{detail}</span>}
      </p>
      {isTurn && (
        <span className="shrink-0 rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
          To move
        </span>
      )}
    </div>
  );
}
