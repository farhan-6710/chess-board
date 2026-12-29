export const SOCKET_EVENTS = {
  // Client to server
  MOVE_MAKE: "move:make",
  DRAW_CLAIM: "draw:claim",
  DRAW_OFFER: "draw:offer",
  DRAW_RESPOND: "draw:respond",
  GAME_RESIGN: "game:resign",
  GAME_CLAIM_WIN: "game:claim-win",
  GAME_REMATCH: "game:rematch",

  // Server to client
  ROOM_UPDATED: "room:updated",
};
