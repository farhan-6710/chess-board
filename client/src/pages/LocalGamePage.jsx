import { useState } from "react";
import { useBlocker, useNavigate } from "react-router";
import Chessboard from "@/components/board/Chessboard";
import ConfirmDialog from "@/components/game/ConfirmDialog";
import GameLayout from "@/components/game/GameLayout";
import GameOverDialog from "@/components/game/GameOverDialog";
import LocalGameControls from "@/components/game/LocalGameControls";
import PlayerBar from "@/components/game/PlayerBar";
import { ROUTES } from "@/constants/routes";
import { useLocalGame } from "@/hooks/useLocalGame";
import { COLOR_NAMES } from "@/lib/gameText";
import { COLORS } from "@shared/chess/constants";
import { getOppositeColor } from "@shared/chess/rules";

export default function LocalGamePage() {
  const navigate = useNavigate();
  const { game, canAgreeDraw, makeMove, claimDraw, agreeDraw, restart, forgetGame } = useLocalGame();
  const [orientation, setOrientation] = useState(COLORS.WHITE);
  const [isRestartOpen, setIsRestartOpen] = useState(false);
  const [isDrawOpen, setIsDrawOpen] = useState(false);
  const [isResultClosed, setIsResultClosed] = useState(false);

  // Also catches the logo link and the browser's Back button
  const isInProgress = game.moveCount > 0 && !game.result;
  const blocker = useBlocker(isInProgress);

  const opponent = getOppositeColor(orientation);
  const activeColor = game.result ? null : game.turn;

  function startNewGame() {
    setIsResultClosed(false);
    restart();
  }

  function leaveFinishedGame() {
    forgetGame();
    navigate(ROUTES.HOME);
  }

  return (
    <>
      <GameLayout
        opponentBar={<PlayerBar name={COLOR_NAMES[opponent]} color={opponent} isTurn={activeColor === opponent} />}
        board={<Chessboard game={game} orientation={orientation} playableColor="both" onMove={makeMove} />}
        playerBar={<PlayerBar name={COLOR_NAMES[orientation]} color={orientation} isTurn={activeColor === orientation} />}
        controls={
          <LocalGameControls
            game={game}
            canAgreeDraw={canAgreeDraw}
            onFlip={() => setOrientation(opponent)}
            onClaimDraw={claimDraw}
            onAgreeDraw={() => setIsDrawOpen(true)}
            onRestart={() => (game.result ? startNewGame() : setIsRestartOpen(true))}
            onPlayAgain={startNewGame}
            onLeave={() => (game.result ? leaveFinishedGame() : navigate(ROUTES.HOME))}
          />
        }
      />

      {game.result && (
        <GameOverDialog
          result={game.result}
          isOpen={!isResultClosed}
          onOpenChange={(isOpen) => setIsResultClosed(!isOpen)}
          onPlayAgain={startNewGame}
          onHome={leaveFinishedGame}
        />
      )}
      <ConfirmDialog
        isOpen={isRestartOpen}
        onOpenChange={setIsRestartOpen}
        title="Restart the game?"
        description="The pieces go back to the start. This can't be undone."
        confirmLabel="Restart"
        onConfirm={startNewGame}
        isDestructive
      />
      <ConfirmDialog
        isOpen={isDrawOpen}
        onOpenChange={setIsDrawOpen}
        title="End in a draw?"
        description="Both players need to agree."
        confirmLabel="We agree"
        onConfirm={agreeDraw}
      />
      <ConfirmDialog
        isOpen={blocker.state === "blocked"}
        onOpenChange={(isOpen) => !isOpen && blocker.state === "blocked" && blocker.reset()}
        title="Leave this game?"
        description="It stays saved on this device. Open Local multiplayer to carry on."
        confirmLabel="Leave"
        onConfirm={(event) => {
          // Closing the dialog would call reset() and undo proceed(). It closes when the page changes
          event.preventDefault();
          blocker.proceed();
        }}
      />
    </>
  );
}
