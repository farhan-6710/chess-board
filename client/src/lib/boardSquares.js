import { COLORS } from "@shared/chess/constants";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"];
const LAST = FILES.length - 1;

const ARROW_STEPS = {
  ArrowUp: { row: -1, column: 0 },
  ArrowDown: { row: 1, column: 0 },
  ArrowLeft: { row: 0, column: -1 },
  ArrowRight: { row: 0, column: 1 },
};

// Rows and columns as seen on screen: 0, 0 is the top left. `orientation` is the colour at the bottom
export function getBoardRows(orientation) {
  const isFlipped = orientation === COLORS.BLACK;
  const ranks = isFlipped ? RANKS.toReversed() : RANKS;
  const files = isFlipped ? FILES.toReversed() : FILES;
  return ranks.map((rank) => files.map((file) => file + rank));
}

export function getSquarePosition(square, orientation) {
  const column = FILES.indexOf(square[0]);
  const row = RANKS.indexOf(square[1]);
  return orientation === COLORS.BLACK ? { row: LAST - row, column: LAST - column } : { row, column };
}

export function isDarkSquare(square) {
  return (FILES.indexOf(square[0]) + RANKS.indexOf(square[1])) % 2 === 1;
}

// The square an arrow key leads to, or null for any other key. Stops at the edge
export function getArrowTarget(key, square, orientation) {
  const step = ARROW_STEPS[key];
  if (!step) return null;
  const position = getSquarePosition(square, orientation);
  const row = Math.min(LAST, Math.max(0, position.row + step.row));
  const column = Math.min(LAST, Math.max(0, position.column + step.column));
  return getBoardRows(orientation)[row][column];
}
