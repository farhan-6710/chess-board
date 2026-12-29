import { PIECE_TYPES } from "@shared/chess/constants";

// Only castling moves a king two files
export function isCastling(piece, { from, to }) {
  return piece.type === PIECE_TYPES.KING && Math.abs(from.charCodeAt(0) - to.charCodeAt(0)) === 2;
}

function findCapturedPiece(previousGame, game) {
  const idsOnBoard = new Set(Object.values(game.board).map((piece) => piece.id));
  return Object.values(previousGame.board).find((piece) => !idsOnBoard.has(piece.id));
}

const capitalize = (word) => word[0].toUpperCase() + word.slice(1);

// The last move in a title and a description. `name` is who made it, such as "Black" or "You"
export function describeMove({ previousGame, game, name }) {
  const { from, to, promotion } = game.lastMove;
  const piece = game.board[to];
  const captured = findCapturedPiece(previousGame, game);
  const movedType = promotion ? PIECE_TYPES.PAWN : piece.type;
  const description = `${capitalize(movedType)} ${from} to ${to}`;

  if (isCastling(piece, game.lastMove)) return { title: `${name} castled`, description: `King to ${to}` };
  if (promotion) return { title: `${name} got a new ${promotion}`, description };
  if (captured) return { title: `${name} took a ${captured.type}`, description };
  return { title: `${name} played ${to}`, description };
}
