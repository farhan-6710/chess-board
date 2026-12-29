import { getOppositeColor } from "../../../shared/chess/rules.js";

// A seat ("creator" or "guest") belongs to one player for the whole life of the room.
// Its colour doesn't: a rematch swaps the colours

export const getOtherSeat = (seat) => (seat === "creator" ? "guest" : "creator");

export const getSeatColor = (room, seat) =>
  seat === "creator" ? room.creator_color : getOppositeColor(room.creator_color);
