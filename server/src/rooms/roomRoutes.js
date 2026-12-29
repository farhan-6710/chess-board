import { Router } from "express";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../../../shared/roomLimits.js";
import { markDisconnected } from "../game/presence.js";
import {
  createPlayerToken,
  hashPassword,
  hashToken,
  isCorrectPassword,
  parseRoomId,
} from "./credentials.js";
import { createRoomLimit, joinRoomLimit } from "./rateLimits.js";
import { createRoom, findRoom, findSeat, joinRoom } from "./roomQueries.js";
import { toRoomState } from "./toRoomState.js";

const PASSWORD_ERROR = `Password must be ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_LENGTH} characters`;
const NOT_FOUND_ERROR = "Room not found. Check the room ID";
const FULL_ERROR = "This room already has two players";

const isValidPassword = (password) =>
  typeof password === "string" &&
  password.length >= PASSWORD_MIN_LENGTH &&
  password.length <= PASSWORD_MAX_LENGTH;

// An ID no room could have never reaches the database
async function findRoomByParam(param) {
  const roomId = parseRoomId(param);
  return roomId ? findRoom(roomId) : null;
}

export const roomRoutes = Router();

// Create a room and take its first seat
roomRoutes.post("/rooms", createRoomLimit, async (req, res) => {
  const { password } = req.body ?? {};
  if (!isValidPassword(password)) {
    return res.status(400).json({ error: PASSWORD_ERROR });
  }

  const playerToken = createPlayerToken();
  const room = await createRoom(await hashPassword(password), hashToken(playerToken));
  res.status(201).json({ roomId: room.id, playerToken });
});

// Join a room as the second player
roomRoutes.post("/rooms/:roomId/join", joinRoomLimit, async (req, res) => {
  const { password } = req.body ?? {};
  if (!isValidPassword(password)) {
    return res.status(400).json({ error: PASSWORD_ERROR });
  }

  const room = await findRoomByParam(req.params.roomId);
  if (!room) {
    return res.status(404).json({ error: NOT_FOUND_ERROR });
  }
  // Before the password check, so a full room never tells whether the password was right
  if (room.guest_token_hash) {
    return res.status(409).json({ error: FULL_ERROR });
  }
  if (!(await isCorrectPassword(password, room.password_hash))) {
    return res.status(401).json({ error: "Wrong password" });
  }

  const playerToken = createPlayerToken();
  const joinedRoom = await joinRoom(room.id, hashToken(playerToken));
  // Someone else took the seat while the password was being checked
  if (!joinedRoom) {
    return res.status(409).json({ error: FULL_ERROR });
  }
  // Not connected yet: the wait before the creator may claim a win starts now
  markDisconnected(joinedRoom.id, "guest");
  res.json({ roomId: joinedRoom.id, playerToken });
});

// Get the room as the player who owns the token sees it
roomRoutes.get("/rooms/:roomId", async (req, res) => {
  const room = await findRoomByParam(req.params.roomId);
  if (!room) {
    return res.status(404).json({ error: NOT_FOUND_ERROR });
  }

  // The header looks like "Bearer <playerToken>"
  const playerToken = req.get("Authorization")?.match(/^Bearer (.+)$/i)?.[1];
  const seat = findSeat(room, playerToken);
  if (!seat) {
    return res.status(401).json({ error: "You don't have a seat in this room" });
  }
  res.json(toRoomState(room, seat));
});
