import { ChevronRightIcon } from "lucide-react";
import PieceIcon from "@/components/pieces/PieceIcon";
import { cn } from "@/lib/utils";

// One option on the home screen. The piece stands on its own board square.
// Other props go to the button
export default function ModeCard({ title, description, piece, isOnDarkSquare, ...buttonProps }) {
  return (
    <button
      type="button"
      {...buttonProps}
      className="group flex w-full cursor-pointer items-center gap-4 overflow-hidden rounded-xl border bg-card pr-4 text-left transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/60 sm:gap-5 sm:pr-5"
    >
      <span className={cn("flex w-22 shrink-0 items-center self-stretch sm:w-26", isOnDarkSquare ? "bg-board-dark" : "bg-board-light")}>
        <PieceIcon {...piece} className="aspect-square h-auto transition-transform duration-200 ease-out group-hover:-translate-y-1.5" />
      </span>
      <span className="min-w-0 flex-1 py-2">
        <span className="block font-heading text-xl font-semibold sm:text-2xl">{title}</span>
        <span className="mt-0.5 block text-pretty text-muted-foreground sm:text-base">{description}</span>
      </span>
      <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
    </button>
  );
}
