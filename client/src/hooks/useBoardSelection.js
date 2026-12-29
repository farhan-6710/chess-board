import { useState } from "react";
import { getLegalMoves } from "@shared/chess/rules";

const NO_CHOICE = { moveCount: null, pickedSquare: null, promotionSquare: null };

// Which piece is picked up, where it can go, and whether a promotion choice is open.
// A choice belongs to one move of the game, so when the game changes or ends it disappears by itself
export function useBoardSelection({ game, playableColor, onMove }) {
  const [choice, setChoice] = useState(NO_CHOICE);

  const canPlay = !game.result && (playableColor === "both" || playableColor === game.turn);
  const isOwnPiece = (square) => canPlay && game.board[square]?.color === game.turn;

  const { pickedSquare, promotionSquare } = choice.moveCount === game.moveCount ? choice : NO_CHOICE;
  const selectedSquare = pickedSquare && isOwnPiece(pickedSquare) ? pickedSquare : null;
  const legalMoves = selectedSquare ? getLegalMoves(game, selectedSquare) : [];
  const promotionMoves = legalMoves.filter((move) => move.to === promotionSquare && move.promotion);

  function choose(nextPickedSquare, nextPromotionSquare = null) {
    setChoice({ moveCount: game.moveCount, pickedSquare: nextPickedSquare, promotionSquare: nextPromotionSquare });
  }

  function playMove(move) {
    choose(null);
    onMove(move);
  }

  function chooseSquare(square) {
    const move = legalMoves.find((legalMove) => legalMove.to === square);
    if (move?.promotion) {
      choose(selectedSquare, square);
      return;
    }
    if (move) {
      playMove(move);
      return;
    }
    // Another of your pieces changes the selection. The same piece, or anything else, clears it
    choose(isOwnPiece(square) && square !== selectedSquare ? square : null);
  }

  return {
    selectedSquare,
    legalMoves,
    promotionMoves,
    isOwnPiece,
    chooseSquare,
    playMove,
    clearSelection: () => choose(null),
    cancelPromotion: () => choose(selectedSquare),
  };
}
