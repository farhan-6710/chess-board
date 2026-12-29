import { useState } from "react";
import { useNavigate } from "react-router";
import Chessboard from "@/components/board/Chessboard";
import ConfirmDialog from "@/components/game/ConfirmDialog";
import GameControls from "@/components/game/GameControls";
import GameLayout from "@/components/game/GameLayout";
import PlayerBar from "@/components/game/PlayerBar";
import { ROUTES } from "@/constants/routes";
import { useMoveToast } from "@/hooks/useMoveToast";
import { COLOR_NAMES } from "@/lib/gameText";
import { getClaimableDraw, getOppositeColor } from "@shared/chess/rules";
import { getRematchState } from "./getRematchState";
import { getRoomBanner } from "./getRoomBanner";
import OnlineGameMenu from "./OnlineGameMenu";
import OnlineGameOver from "./OnlineGameOver";

// `room` is the RoomState, `socket` what useRoomSocket returns
export default function OnlineGame({ room, socket }) {
  const navigate = useNavigate();
  const [isFlipped, setIsFlipped] = useState(false);
  const [isResignOpen, setIsResignOpen] = useState(false);
  const [isLeaveOpen, setIsLeaveOpen] = useState(false);

  const { game, yourColor } = room;
  useMoveToast(game, yourColor);
  const opponent = getOppositeColor(yourColor);
  const isConnected = socket.connection.state === "connected";
  const canPlay = isConnected && !game.result;
  const isOpponentAway = isConnected && !room.connected[opponent];
  const rematch = getRematchState(room, isConnected);

  function getDetail(color) {
    if (color === opponent && isOpponentAway) return "Away";
    if (color === yourColor && room.drawOfferedBy === yourColor) return "Draw offered";
    return COLOR_NAMES[color];
  }

  function getPlayerBar(color) {
    return (
      <PlayerBar
        game={game}
        name={color === yourColor ? "You" : "Opponent"}
        detail={getDetail(color)}
        color={color}
      />
    );
  }

  const goHome = () => navigate(ROUTES.HOME);

  // Leaving gives up the game. The browser's Back button doesn't, so it can't happen by accident
  async function leaveGame() {
    if (await socket.resign()) goHome();
  }

  const bottomColor = isFlipped ? opponent : yourColor;

  return (
    <>
      <GameLayout
        menu={
          <OnlineGameMenu
            room={room}
            canPlay={canPlay}
            onOfferDraw={socket.offerDraw}
            onResign={() => setIsResignOpen(true)}
            onLeave={() => (game.result ? goHome() : setIsLeaveOpen(true))}
          />
        }
        banner={getRoomBanner(room, socket)}
        opponentBar={getPlayerBar(getOppositeColor(bottomColor))}
        board={
          <Chessboard
            game={game}
            orientation={bottomColor}
            playableColor={isConnected ? yourColor : null}
            onMove={socket.makeMove}
          />
        }
        playerBar={getPlayerBar(bottomColor)}
        controls={
          <GameControls
            game={game}
            viewerColor={yourColor}
            canClaimDraw={canPlay && game.turn === yourColor && getClaimableDraw(game) !== null}
            onClaimDraw={socket.claimDraw}
            onFlip={() => setIsFlipped(!isFlipped)}
            playAgainLabel={rematch.label}
            isPlayAgainDisabled={rematch.isDisabled}
            onPlayAgain={socket.requestRematch}
          />
        }
      />

      {game.result && <OnlineGameOver room={room} rematch={rematch} onRematch={socket.requestRematch} onHome={goHome} />}
      <ConfirmDialog
        isOpen={isResignOpen && !game.result}
        onOpenChange={setIsResignOpen}
        title="Resign this game?"
        description="Your opponent wins. This can't be undone."
        confirmLabel="Resign"
        onConfirm={socket.resign}
        isDestructive
      />
      <ConfirmDialog
        isOpen={isLeaveOpen && !game.result}
        onOpenChange={setIsLeaveOpen}
        title="Leave this game?"
        description="Leaving resigns, so your opponent wins."
        confirmLabel="Resign and leave"
        onConfirm={leaveGame}
        isDestructive
      />
    </>
  );
}
