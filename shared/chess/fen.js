// Helpers used only by tests. FEN is the standard one-line text for a position
import { COLORS, PIECE_TYPES } from "./constants.js";
import { createPiece } from "./board.js";
import { getPositionKey } from "./draws.js";
import { applyMove, getLegalMoves } from "./rules.js";

const LETTER_TYPES = {
  k: PIECE_TYPES.KING,
  q: PIECE_TYPES.QUEEN,
  r: PIECE_TYPES.ROOK,
  b: PIECE_TYPES.BISHOP,
  n: PIECE_TYPES.KNIGHT,
  p: PIECE_TYPES.PAWN,
};

function parseBoard(placement) {
  const board = {};
  placement.split("/").forEach((row, rowIndex) => {
    // "3p" means three empty squares, then a black pawn
    const cells = row.replace(/\d/g, (count) => "-".repeat(Number(count)));
    [...cells].forEach((letter, fileIndex) => {
      if (letter === "-") return;
      const square = "abcdefgh"[fileIndex] + (8 - rowIndex);
      const color = letter === letter.toUpperCase() ? COLORS.WHITE : COLORS.BLACK;
      board[square] = createPiece(color, LETTER_TYPES[letter.toLowerCase()], square);
    });
  });
  return board;
}

export function gameFromFen(fen) {
  const [placement, turn, castling, enPassant, halfmoveClock, moveNumber] = fen.split(" ");
  const position = {
    board: parseBoard(placement),
    turn: turn === "w" ? COLORS.WHITE : COLORS.BLACK,
    castlingRights: {
      white: { kingside: castling.includes("K"), queenside: castling.includes("Q") },
      black: { kingside: castling.includes("k"), queenside: castling.includes("q") },
    },
    enPassantTarget: enPassant === "-" ? null : enPassant,
  };
  return {
    ...position,
    halfmoveClock: Number(halfmoveClock),
    positionCounts: { [getPositionKey(position)]: 1 },
    moveCount: (Number(moveNumber) - 1) * 2 + (turn === "w" ? 0 : 1),
    lastMove: null,
    result: null,
  };
}

// Moves are written like "e2e4", or "e7e8 queen" for a promotion
export function playMoves(game, ...moves) {
  return moves.reduce((current, text) => {
    const [squares, promotion] = text.split(" ");
    const move = { from: squares.slice(0, 2), to: squares.slice(2) };
    const next = applyMove(current, promotion ? { ...move, promotion } : move);
    if (!next) throw new Error(`Illegal move in a test: ${text}`);
    return next;
  }, game);
}

export function getTargets(game, from) {
  return getLegalMoves(game, from).map((move) => move.to).sort();
}
