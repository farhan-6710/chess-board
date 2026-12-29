export const STORAGE_KEYS = {
  THEME: "rookery-theme",
  BOARD_THEME: "rookery-board-theme",
  PIECE_THEME: "rookery-piece-theme",
  LOCAL_GAME: "rookery-local-game",
  // One key per room, so closing the tab doesn't lose the seat
  PLAYER_TOKEN: (roomId) => `rookery-player-token-${roomId}`,
};
