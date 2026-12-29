import PieceIcon from "@/components/pieces/PieceIcon";
import { COLOR_NAMES } from "@/lib/gameText";
import { getLostPieces } from "@shared/chess/rules";

// The pieces of one colour that are out of the game
export default function LostPieces({ game, color }) {
  const lostPieces = getLostPieces(game, color);
  if (lostPieces.length === 0) {
    return <p className="hidden text-sm text-muted-foreground panel:block">No pieces taken yet</p>;
  }

  return (
    <ul aria-label={`${COLOR_NAMES[color]} pieces taken`} className="flex gap-1 panel:gap-1.5">
      {lostPieces.map(({ type, count }) => (
        // The count in the key makes the piece pop in again each time one more is taken
        <li key={type + count} className="relative flex animate-in items-center duration-300 zoom-in-50">
          <span className="size-5 rounded-sm bg-board-dark md:portrait:size-7 panel:size-11 panel:rounded-md">
            <PieceIcon type={type} color={color} />
          </span>
          <span className="sr-only">
            {count} {type}
          </span>
          {count > 1 && (
            <span
              aria-hidden="true"
              className="pl-0.5 text-xs font-semibold tabular-nums panel:absolute panel:-right-1 panel:-bottom-1 panel:rounded-full panel:border panel:bg-card panel:px-1.5"
            >
              {count}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
