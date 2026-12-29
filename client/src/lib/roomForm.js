import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, ROOM_ID_LENGTH } from "@shared/roomLimits";

export function cleanRoomId(text) {
  return text.trim().toUpperCase();
}

// Both return an error message, or null when the value is fine
export function getRoomIdError(roomId) {
  if (!roomId) return "Enter the room ID you were given.";
  if (roomId.length !== ROOM_ID_LENGTH) return `A room ID has ${ROOM_ID_LENGTH} characters.`;
  return null;
}

export function getPasswordError(password) {
  if (password.length >= PASSWORD_MIN_LENGTH && password.length <= PASSWORD_MAX_LENGTH) return null;
  return `Use ${PASSWORD_MIN_LENGTH} to ${PASSWORD_MAX_LENGTH} characters.`;
}
