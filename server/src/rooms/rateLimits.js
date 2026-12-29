import { rateLimit } from "express-rate-limit";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

export const MAX_REQUESTS = 20;

// Counted per IP address. Enough for a few players on one network and some typing mistakes,
// far too few to guess a password
const options = {
  windowMs: FIFTEEN_MINUTES_MS,
  limit: MAX_REQUESTS,
  message: { error: "Too many attempts. Wait a few minutes and try again" },
};

// Two limiters, so creating rooms doesn't use up attempts to join one
export const createRoomLimit = rateLimit(options);
export const joinRoomLimit = rateLimit(options);
