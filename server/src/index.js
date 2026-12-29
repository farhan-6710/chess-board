import { createServer } from "node:http";
import { Server } from "socket.io";
import { app, CLIENT_ORIGIN } from "./app.js";
import { pool } from "./db.js";
import { startGameSockets } from "./game/gameSockets.js";
import { startStaleRoomCleanup } from "./rooms/staleRooms.js";

const PORT = process.env.PORT || 4000;

// The largest honest message is a few hundred bytes. Socket.IO's own limit is 1 MB
const MAX_MESSAGE_BYTES = 10_000;

// Starts HTTP and Socket.IO together. Tests call it with port 0, which means any free port
export function startServer({ port, claimWinDelayMs }) {
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: CLIENT_ORIGIN },
    maxHttpBufferSize: MAX_MESSAGE_BYTES,
  });
  startGameSockets(io, claimWinDelayMs);

  return new Promise((resolve, reject) => {
    httpServer.once("error", reject);
    httpServer.listen(port, () => resolve({ io, port: httpServer.address().port }));
  });
}

// Only when this file itself is started, not when a test imports it
if (import.meta.main) {
  const { io, port } = await startServer({ port: PORT });
  startStaleRoomCleanup();
  console.log(`Server running on http://localhost:${port}`);

  // Closing the connections makes the clients connect again as soon as a new server is up
  const stop = async () => {
    await io.close();
    await pool.end();
    process.exit(0);
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}
