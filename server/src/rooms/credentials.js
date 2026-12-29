import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { ROOM_ID_LENGTH } from "../../../shared/roomLimits.js";

// The async version runs outside the main thread, so hashing never holds up other players
const scryptAsync = promisify(scrypt);

const SALT_BYTES = 16;
const HASH_BYTES = 64;
const TOKEN_BYTES = 32;

// No 0/O or 1/I, which look alike
const ROOM_ID_CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_ID_PATTERN = new RegExp(`^[${ROOM_ID_CHARACTERS}]{${ROOM_ID_LENGTH}}$`);

// --- passwords ---

// Saved as "salt:hash". The salt makes equal passwords look different in the database
export async function hashPassword(password) {
  const salt = randomBytes(SALT_BYTES);
  const hash = await scryptAsync(password, salt, HASH_BYTES);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export async function isCorrectPassword(password, passwordHash) {
  const [salt, savedHash] = passwordHash.split(":");
  const hash = await scryptAsync(password, Buffer.from(salt, "hex"), HASH_BYTES);
  return timingSafeEqual(hash, Buffer.from(savedHash, "hex"));
}

// --- player tokens ---

export function createPlayerToken() {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

// A fast hash is enough here: unlike a password, a random token can't be guessed
export function hashToken(playerToken) {
  return createHash("sha256").update(playerToken).digest("hex");
}

export function isCorrectToken(playerToken, tokenHash) {
  if (typeof playerToken !== "string" || !tokenHash) return false;
  // timingSafeEqual takes the same time wherever the difference is, so it gives no hints
  return timingSafeEqual(Buffer.from(hashToken(playerToken)), Buffer.from(tokenHash));
}

// --- room IDs ---

export function createRoomId() {
  const characters = Array.from(
    { length: ROOM_ID_LENGTH },
    () => ROOM_ID_CHARACTERS[randomInt(ROOM_ID_CHARACTERS.length)],
  );
  return characters.join("");
}

// Turns what a player typed into a room ID, or null when no room could have it
export function parseRoomId(value) {
  if (typeof value !== "string") return null;
  const roomId = value.trim().toUpperCase();
  return ROOM_ID_PATTERN.test(roomId) ? roomId : null;
}
