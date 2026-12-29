import PieceIcon from "@/components/pieces/PieceIcon";
import { COLORS, PIECE_TYPES } from "@shared/chess/constants";

// What happened, what to do next, and buttons for it as children
export default function ErrorMessage({ title, message, children }) {
  return (
    <div role="alert" className="reveal-rise mx-auto flex max-w-md flex-col items-center px-6 py-10 text-center">
      <div className="mb-6 size-24 rounded-lg bg-board-dark">
        <PieceIcon type={PIECE_TYPES.KING} color={COLORS.WHITE} className="translate-x-[14%] translate-y-[6%] rotate-72" />
      </div>
      <h1 className="text-3xl font-semibold text-balance">{title}</h1>
      <p className="mt-2 text-lg text-pretty text-muted-foreground">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
