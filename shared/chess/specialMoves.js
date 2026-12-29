import { COLORS, PIECE_TYPES } from "./constants.js";
import { getOppositeColor } from "./board.js";
import { getAttackedSquares, isKingInCheck, isSquareAttacked } from "./attacks.js";

// `kingPath` is the file the king crosses, then the file it lands on
const CASTLING_SIDES = {
  kingside: { rookFile: "h", kingPath: ["f", "g"], emptyFiles: ["f", "g"] },
  queenside: { rookFile: "a", kingPath: ["d", "c"], emptyFiles: ["b", "c", "d"] },
};

function getHomeRank(color) {
  return color === COLORS.WHITE ? "1" : "8";
}

function getCastlingTargets({ board, castlingRights }, color) {
  const rank = getHomeRank(color);
  const opponent = getOppositeColor(color);

  return Object.entries(CASTLING_SIDES)
    .filter(([side, { kingPath, emptyFiles }]) => {
      if (!castlingRights[color][side]) return false;
      if (emptyFiles.some((file) => board[file + rank])) return false;
      return ["e", ...kingPath].every((file) => !isSquareAttacked(board, file + rank, opponent));
    })
    .map(([, { kingPath }]) => kingPath[1] + rank);
}

// A right is lost when a piece leaves the king's or rook's square, or captures the rook
export function getCastlingRightsAfter(castlingRights, { from, to }) {
  const keepsRight = (color, side) => {
    const rank = getHomeRank(color);
    const squares = [`e${rank}`, CASTLING_SIDES[side].rookFile + rank];
    return castlingRights[color][side] && !squares.includes(from) && !squares.includes(to);
  };
  const getRights = (color) => ({
    kingside: keepsRight(color, "kingside"),
    queenside: keepsRight(color, "queenside"),
  });
  return { white: getRights(COLORS.WHITE), black: getRights(COLORS.BLACK) };
}

function getEnPassantTargets({ board, enPassantTarget }, from) {
  return getAttackedSquares(board, from).filter((square) => square === enPassantTarget);
}

// Where castling and en passant can take a piece. King safety after en passant isn't checked here
export function getSpecialTargets(game, from) {
  const { type, color } = game.board[from];
  if (type === PIECE_TYPES.KING) return getCastlingTargets(game, color);
  if (type === PIECE_TYPES.PAWN) return getEnPassantTargets(game, from);
  return [];
}

// False when capturing would leave the pawn's own king in check
export function hasLegalEnPassant(position) {
  const { board, turn, enPassantTarget } = position;
  return Object.keys(board).some((from) => {
    if (board[from].type !== PIECE_TYPES.PAWN || board[from].color !== turn) return false;
    if (getEnPassantTargets(position, from).length === 0) return false;
    return !isKingInCheck(getBoardAfter(board, { from, to: enPassantTarget }), turn);
  });
}

// A new board with the move played, including the castling rook and an en passant capture
export function getBoardAfter(board, { from, to, promotion }) {
  const { [from]: piece, ...otherPieces } = board;
  const movedPiece = promotion ? { ...piece, type: promotion } : piece;
  const nextBoard = { ...otherPieces, [to]: movedPiece };

  // Only en passant takes a pawn diagonally to an empty square
  const isEnPassant = piece.type === PIECE_TYPES.PAWN && from[0] !== to[0] && !board[to];
  if (isEnPassant) delete nextBoard[to[0] + from[1]];

  // Only castling takes a king from the e-file to the g-file or c-file
  const castlingSide = Object.values(CASTLING_SIDES).find(({ kingPath }) => kingPath[1] === to[0]);
  if (piece.type === PIECE_TYPES.KING && from[0] === "e" && castlingSide) {
    const { rookFile, kingPath } = castlingSide;
    nextBoard[kingPath[0] + from[1]] = board[rookFile + from[1]];
    delete nextBoard[rookFile + from[1]];
  }
  return nextBoard;
}
