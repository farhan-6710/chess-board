import { app } from "../src/app.js";
import { pool } from "../src/db.js";
import { createRoomLimit, joinRoomLimit } from "../src/rooms/rateLimits.js";

const TEST_HOST = "127.0.0.1";

export const deleteAllRooms = () => pool.query("DELETE FROM rooms");

// All tests share one IP address, so the limits must start again before each test
export function resetRateLimits() {
  createRoomLimit.resetKey(TEST_HOST);
  joinRoomLimit.resetKey(TEST_HOST);
}

// Starts the API on any free port
export function startTestServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, TEST_HOST, () => {
      resolve({ server, url: `http://${TEST_HOST}:${server.address().port}` });
    });
  });
}
