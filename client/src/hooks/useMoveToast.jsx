import { useEffect, useRef } from "react";
import PieceIcon from "@/components/pieces/PieceIcon";
import { useToast } from "@/hooks/useToast";
import { COLOR_NAMES } from "@/lib/gameText";
import { describeMove } from "@/lib/moveText";

const DURATION_MS = 2200;

// Tells both players what was just played. `viewerColor` is your colour online, or null when both
// players share the screen
export function useMoveToast(game, viewerColor = null) {
  const { showToast } = useToast();
  const previousGameRef = useRef(game);

  useEffect(() => {
    const previousGame = previousGameRef.current;
    previousGameRef.current = game;
    // Not after a refresh, a new game or a refused move. The result has its own dialog
    if (game.moveCount !== previousGame.moveCount + 1 || game.result) return;

    const piece = game.board[game.lastMove.to];
    const onlineName = piece.color === viewerColor ? "You" : "Opponent";
    showToast({
      ...describeMove({ previousGame, game, name: viewerColor ? onlineName : COLOR_NAMES[piece.color] }),
      icon: (
        <span className="size-full bg-board-dark">
          <PieceIcon type={piece.type} color={piece.color} />
        </span>
      ),
      duration: DURATION_MS,
      // Chessboard already announces every move
      isDecorative: true,
    });
  }, [game, viewerColor, showToast]);
}
