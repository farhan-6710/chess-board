import { deleteStaleRooms } from "./roomQueries.js";

const ONE_HOUR_MS = 60 * 60 * 1000;

// A failed cleanup is only logged: the next one tries again
async function cleanUp() {
  try {
    await deleteStaleRooms();
  } catch (error) {
    console.error("Deleting old rooms failed:", error.message);
  }
}

// Cleans up now and then every hour. Returns the timer
export function startStaleRoomCleanup() {
  cleanUp();
  // unref: this timer alone doesn't keep the server running when it wants to stop
  return setInterval(cleanUp, ONE_HOUR_MS).unref();
}
