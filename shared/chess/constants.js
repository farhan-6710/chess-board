export const COLORS = {
  WHITE: "white",
  BLACK: "black",
};

export const PIECE_TYPES = {
  KING: "king",
  QUEEN: "queen",
  ROOK: "rook",
  BISHOP: "bishop",
  KNIGHT: "knight",
  PAWN: "pawn",
};

// What a pawn can become, in the order the player sees them
export const PROMOTION_TYPES = [
  PIECE_TYPES.QUEEN,
  PIECE_TYPES.ROOK,
  PIECE_TYPES.BISHOP,
  PIECE_TYPES.KNIGHT,
];

export const GAME_END_REASON = {
  CHECKMATE: "checkmate",
  RESIGNATION: "resignation",
  ABANDONMENT: "abandonment",
  STALEMATE: "stalemate",
  DEAD_POSITION: "dead-position",
  AGREEMENT: "agreement",
  THREEFOLD_REPETITION: "threefold-repetition",
  FIFTY_MOVES: "fifty-moves",
  FIVEFOLD_REPETITION: "fivefold-repetition",
  SEVENTY_FIVE_MOVES: "seventy-five-moves",
};
