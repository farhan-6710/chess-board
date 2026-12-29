// How the cached RoomState changes. Every function returns a new object, or `current` unchanged

// A `room:updated` from the server
export function mergeSocketRoom(current, update) {
  if (!current || update.version > current.version) return update;
  if (update.version < current.version) return current;
  // The same version differs only in who is connected. Your own move may still be on its way to
  // the server, so the game must stay as it is
  return { ...current, connected: update.connected };
}

// Did the opponent turn down your draw offer, by declining or by moving? Swapped colours mean a new game
export function isDrawDeclined(room, update) {
  if (!room || update.version <= room.version || update.yourColor !== room.yourColor) return false;
  return room.drawOfferedBy === room.yourColor && !update.drawOfferedBy && !update.game.result;
}

// An answer to GET /rooms/:roomId. It never knows who is connected
export function mergeFetchedRoom(current, fetched) {
  if (!current) return fetched;
  if (fetched.version < current.version) return current;
  return { ...fetched, connected: current.connected };
}

// Your move was refused: back to the room before it, unless a newer one has arrived since
export function undoMove(current, roomBefore) {
  if (!current || current.version !== roomBefore.version) return current;
  return { ...roomBefore, connected: current.connected };
}
