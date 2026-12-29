import { STORAGE_KEYS } from "@/constants/storageKeys";
import { readStorage, removeStorage, writeStorage } from "@/lib/storage";
import { COLORS, GAME_END_REASON, PIECE_TYPES } from "@shared/chess/constants";

const SQUARE = /^[a-h][1-8]$/;

const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value) => Number.isInteger(value) && value >= 0;
const isColor = (value) => Object.values(COLORS).includes(value);
const isSquare = (value) => typeof value === "string" && SQUARE.test(value);

function isPiece(piece) {
  return (
    isObject(piece) &&
    typeof piece.id === "string" &&
    isColor(piece.color) &&
    Object.values(PIECE_TYPES).includes(piece.type)
  );
}

function isBoard(board) {
  if (!isObject(board)) return false;
  if (!Object.keys(board).every(isSquare) || !Object.values(board).every(isPiece)) return false;

  const pieces = Object.values(board);
  const hasUniqueIds = new Set(pieces.map((piece) => piece.id)).size === pieces.length;
  const kings = pieces.filter((piece) => piece.type === PIECE_TYPES.KING).map((piece) => piece.color);
  return hasUniqueIds && kings.toSorted().join() === [COLORS.BLACK, COLORS.WHITE].join();
}

function isCastlingRights(rights) {
  return Object.values(COLORS).every(
    (color) => typeof rights?.[color]?.kingside === "boolean" && typeof rights[color].queenside === "boolean",
  );
}

function isLastMove(lastMove, board) {
  return lastMove === null || (isSquare(lastMove?.from) && isSquare(lastMove.to) && Boolean(board[lastMove.to]));
}

function isResult(result) {
  if (result === null) return true;
  const isKnownReason = Object.values(GAME_END_REASON).includes(result?.reason);
  return isKnownReason && (result.winner === null || isColor(result.winner));
}

// Is this a whole GameState, as docs/ARCHITECTURE.md describes it?
export function isGameState(game) {
  return (
    isObject(game) &&
    isBoard(game.board) &&
    isColor(game.turn) &&
    isCastlingRights(game.castlingRights) &&
    (game.enPassantTarget === null || isSquare(game.enPassantTarget)) &&
    isCount(game.halfmoveClock) &&
    isObject(game.positionCounts) &&
    Object.values(game.positionCounts).every(isCount) &&
    isCount(game.moveCount) &&
    isLastMove(game.lastMove, game.board) &&
    isResult(game.result)
  );
}

// Null when nothing is saved or the saved text is damaged
export function readSavedGame() {
  try {
    const game = JSON.parse(readStorage(STORAGE_KEYS.LOCAL_GAME));
    return isGameState(game) ? game : null;
  } catch {
    return null;
  }
}

export function writeSavedGame(game) {
  writeStorage(STORAGE_KEYS.LOCAL_GAME, JSON.stringify(game));
}

export function removeSavedGame() {
  removeStorage(STORAGE_KEYS.LOCAL_GAME);
}
