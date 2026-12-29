import { randomInt } from "node:crypto";
import { createGame } from "../../../shared/chess/rules.js";
import { pool } from "../db.js";
import { createRoomId, isCorrectToken } from "./credentials.js";

const MAX_ROOM_ID_ATTEMPTS = 5;

// Saves a new room and returns its row. Tests pass their own `makeRoomId` to force a repeated ID
export async function createRoom(passwordHash, creatorTokenHash, makeRoomId = createRoomId) {
  const creatorColor = randomInt(2) === 0 ? "white" : "black";
  const game = createGame();

  for (let attempt = 1; attempt <= MAX_ROOM_ID_ATTEMPTS; attempt++) {
    // When the ID is already taken, no row is saved and the loop tries another one
    const { rows } = await pool.query(
      `INSERT INTO rooms (id, password_hash, creator_token_hash, creator_color, game)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (id) DO NOTHING
       RETURNING *`,
      [makeRoomId(), passwordHash, creatorTokenHash, creatorColor, game],
    );
    if (rows.length > 0) return rows[0];
  }
  throw new Error("Could not find a free room ID");
}

// The room's row, or null
export async function findRoom(roomId) {
  const { rows } = await pool.query("SELECT * FROM rooms WHERE id = $1", [roomId]);
  return rows[0] ?? null;
}

// Which seat of this room the token belongs to: "creator", "guest" or null
export function findSeat(room, playerToken) {
  if (isCorrectToken(playerToken, room.creator_token_hash)) return "creator";
  if (isCorrectToken(playerToken, room.guest_token_hash)) return "guest";
  return null;
}

// Takes the guest seat and returns the new row, or null when the seat is taken.
// One UPDATE checks and takes the seat together, so two people can't both get it
export async function joinRoom(roomId, guestTokenHash) {
  const { rows } = await pool.query(
    `UPDATE rooms
     SET guest_token_hash = $2, version = version + 1, updated_at = NOW()
     WHERE id = $1 AND guest_token_hash IS NULL
     RETURNING *`,
    [roomId, guestTokenHash],
  );
  return rows[0] ?? null;
}

// Saves a changed copy of a row, such as saveRoom({ ...room, game: newGame }).
// Keep the `version` that was read: null means someone else saved first, so nothing was saved
export async function saveRoom(room) {
  const { rows } = await pool.query(
    `UPDATE rooms
     SET game = $3, creator_color = $4, draw_offered_by = $5, rematch_requested_by = $6,
         version = version + 1, updated_at = NOW()
     WHERE id = $1 AND version = $2
     RETURNING *`,
    [
      room.id,
      room.version,
      room.game,
      room.creator_color,
      room.draw_offered_by,
      room.rematch_requested_by,
    ],
  );
  return rows[0] ?? null;
}

// Deletes rooms nobody joined within 1 hour, and any room unchanged for 24 hours.
// Returns how many were deleted
export async function deleteStaleRooms() {
  const { rowCount } = await pool.query(
    `DELETE FROM rooms
     WHERE updated_at < NOW() - INTERVAL '24 hours'
        OR (guest_token_hash IS NULL AND updated_at < NOW() - INTERVAL '1 hour')`,
  );
  return rowCount;
}
