import { useState } from "react";
import GameOverDialog from "@/components/game/GameOverDialog";

// Shown only while the game has a result, so every finished game starts with an open dialog
export default function OnlineGameOver({ room, rematch, onRematch, onHome }) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <GameOverDialog
      result={room.game.result}
      viewerColor={room.yourColor}
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      note={rematch.note}
      playAgainLabel={rematch.label}
      isPlayAgainDisabled={rematch.isDisabled}
      onPlayAgain={onRematch}
      onHome={onHome}
    />
  );
}
