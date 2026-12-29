import { useState } from "react";
import { readSavedGame, removeSavedGame, writeSavedGame } from "@/lib/savedGame";
import { agreeDraw, applyMove, claimDraw, createGame } from "@shared/chess/rules";

// Two players on one device. Every change is saved, so a refresh keeps the game
export function useLocalGame() {
  const [game, setGame] = useState(() => readSavedGame() ?? createGame());

  // The rules answer null when something isn't allowed: then nothing changes
  function changeGame(nextGame) {
    if (!nextGame) return;
    writeSavedGame(nextGame);
    setGame(nextGame);
  }

  return {
    game,
    canAgreeDraw: agreeDraw(game) !== null,
    makeMove: (move) => changeGame(applyMove(game, move)),
    claimDraw: () => changeGame(claimDraw(game)),
    agreeDraw: () => changeGame(agreeDraw(game)),
    restart: () => changeGame(createGame()),
    forgetGame: removeSavedGame,
  };
}
