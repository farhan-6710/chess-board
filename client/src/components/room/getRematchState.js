import { getOppositeColor } from "@shared/chess/rules";

// What the rematch button says after the end, an optional note, and whether it can be used
export function getRematchState(room, isConnected) {
  if (!isConnected) return { label: "Play again", isDisabled: true };
  if (!room.connected[getOppositeColor(room.yourColor)]) {
    return { label: "Play again", note: "Your opponent has left.", isDisabled: true };
  }
  if (room.rematchRequestedBy === room.yourColor) {
    return { label: "Waiting…", note: "Waiting for your opponent to accept.", isDisabled: true };
  }
  if (room.rematchRequestedBy) {
    return { label: "Accept rematch", note: "Your opponent wants a rematch.", isDisabled: false };
  }
  return { label: "Play again", isDisabled: false };
}
