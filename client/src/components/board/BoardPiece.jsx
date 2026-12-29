import { motion, useReducedMotion } from "motion/react";
import PieceIcon from "@/components/pieces/PieceIcon";
import { getSquarePosition } from "@/lib/boardSquares";
import { cn } from "@/lib/utils";

const SLIDE = { duration: 0.18, ease: "easeOut" };
const CAPTURE = { duration: 0.15 };
const AT_ONCE = { duration: 0 };

export default function BoardPiece({ piece, square, orientation, isOnTop }) {
  const reducesMotion = useReducedMotion();
  const { row, column } = getSquarePosition(square, orientation);
  // A piece is as wide as a square, so 100% is one square
  const position = { x: `${column * 100}%`, y: `${row * 100}%` };

  return (
    <motion.div
      data-piece={piece.id}
      className={cn("absolute top-0 left-0 size-1/8", isOnTop && "z-10")}
      initial={{ ...position, opacity: 0 }}
      animate={{ ...position, opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.6, transition: reducesMotion ? AT_ONCE : CAPTURE }}
      transition={reducesMotion ? AT_ONCE : SLIDE}
    >
      <PieceIcon type={piece.type} color={piece.color} className="size-full" />
    </motion.div>
  );
}
