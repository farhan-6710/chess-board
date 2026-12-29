// The public chess API: the only chess file other code imports functions from.
// Data shapes are in docs/ARCHITECTURE.md
import { COLORS, GAME_END_REASON, PIECE_TYPES, PROMOTION_TYPES } from "./constants.js";
import { createStartingBoard, getOppositeColor, isSquare } from "./board.js";
import { isKingInCheck } from "./attacks.js";
import { getPieceTargets, getSkippedSquare, isPromotion } from "./pieceMoves.js";
import { getBoardAfter, getCastlingRightsAfter, getSpecialTargets } from "./specialMoves.js";
import { getLostPieces } from "./captures.js";
import { getAutomaticDrawReason, getClaimableDrawReason, getPositionKey } from "./draws.js";

export { getLostPieces, getOppositeColor };

export function createGame() {
  const position = {
    board: createStartingBoard(),
    turn: COLORS.WHITE,
    castlingRights: {
      white: { kingside: true, queenside: true },
      black: { kingside: true, queenside: true },
    },
    enPassantTarget: null,
  };
  return {
    ...position,
    halfmoveClock: 0,
    positionCounts: { [getPositionKey(position)]: 1 },
    moveCount: 0,
    lastMove: null,
    result: null,
  };
}

// A promotion appears as four moves
export function getLegalMoves(game, from) {
  const piece = isSquare(from) ? game.board[from] : null;
  if (game.result || piece?.color !== game.turn) return [];

  return [...getPieceTargets(game.board, from), ...getSpecialTargets(game, from)]
    .filter((to) => !isKingInCheck(getBoardAfter(game.board, { from, to }), piece.color))
    .flatMap((to) => {
      if (!isPromotion(piece, to)) return [{ from, to }];
      return PROMOTION_TYPES.map((promotion) => ({ from, to, promotion }));
    });
}

function getAutomaticResult(game) {
  const canMove = Object.keys(game.board).some((from) => getLegalMoves(game, from).length > 0);
  if (!canMove && isInCheck(game, game.turn)) {
    return { winner: getOppositeColor(game.turn), reason: GAME_END_REASON.CHECKMATE };
  }
  const drawReason = canMove ? getAutomaticDrawReason(game) : GAME_END_REASON.STALEMATE;
  return drawReason ? { winner: null, reason: drawReason } : null;
}

// Null when illegal. Never changes `game`, and any input is safe
export function applyMove(game, move) {
  const legalMove = getLegalMoves(game, move?.from).find(
    ({ to, promotion }) => to === move.to && promotion === move.promotion,
  );
  if (!legalMove) return null;

  const piece = game.board[legalMove.from];
  const position = {
    board: getBoardAfter(game.board, legalMove),
    turn: getOppositeColor(game.turn),
    castlingRights: getCastlingRightsAfter(game.castlingRights, legalMove),
    enPassantTarget: getSkippedSquare(piece, legalMove),
  };
  // Earlier positions can't come back after a capture or pawn move
  const isIrreversible = piece.type === PIECE_TYPES.PAWN || Boolean(game.board[legalMove.to]);
  const earlierCounts = isIrreversible ? {} : game.positionCounts;
  const positionKey = getPositionKey(position);
  const nextGame = {
    ...position,
    halfmoveClock: isIrreversible ? 0 : game.halfmoveClock + 1,
    positionCounts: { ...earlierCounts, [positionKey]: (earlierCounts[positionKey] ?? 0) + 1 },
    moveCount: game.moveCount + 1,
    lastMove: legalMove,
    result: null,
  };
  return { ...nextGame, result: getAutomaticResult(nextGame) };
}

export function isInCheck(game, color) {
  return isKingInCheck(game.board, color);
}

// "threefold-repetition", "fifty-moves" or null
export function getClaimableDraw(game) {
  return game.result ? null : getClaimableDrawReason(game);
}

// Null when there is no draw to claim. Only the player to move may claim
export function claimDraw(game) {
  const reason = getClaimableDraw(game);
  return reason ? { ...game, result: { winner: null, reason } } : null;
}

// Null before both sides have moved
export function agreeDraw(game) {
  if (game.result || game.moveCount < 2) return null;
  return { ...game, result: { winner: null, reason: GAME_END_REASON.AGREEMENT } };
}

// `reason` is "resignation" or "abandonment". A draw when the other side has only a king
export function endGameAsLoss(game, loser, reason) {
  if (game.result) return null;
  const opponent = getOppositeColor(loser);
  const opponentPieces = Object.values(game.board).filter((piece) => piece.color === opponent);
  return { ...game, result: { winner: opponentPieces.length > 1 ? opponent : null, reason } };
}
