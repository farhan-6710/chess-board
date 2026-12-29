import { useState } from "react";
import { STORAGE_KEYS } from "@/constants/storageKeys";
import { readStorage, writeStorage } from "@/lib/storage";
import { BRAND } from "../../brand_manifest";

// An unknown saved id falls back to the first theme, the default
function readTheme(storageKey, themes) {
  const savedId = readStorage(storageKey);
  return themes.some((theme) => theme.id === savedId) ? savedId : themes[0].id;
}

// index.html puts the saved themes on <html> at startup. This hook changes them
export function useBoardThemes() {
  const [boardTheme, setBoardTheme] = useState(() => readTheme(STORAGE_KEYS.BOARD_THEME, BRAND.boardThemes));
  const [pieceTheme, setPieceTheme] = useState(() => readTheme(STORAGE_KEYS.PIECE_THEME, BRAND.pieceThemes));

  function changeBoardTheme(id) {
    document.documentElement.dataset.board = id;
    writeStorage(STORAGE_KEYS.BOARD_THEME, id);
    setBoardTheme(id);
  }

  function changePieceTheme(id) {
    document.documentElement.dataset.pieces = id;
    writeStorage(STORAGE_KEYS.PIECE_THEME, id);
    setPieceTheme(id);
  }

  return { boardTheme, pieceTheme, changeBoardTheme, changePieceTheme };
}
