import cors from "cors";
import express from "express";
import { roomRoutes } from "./rooms/roomRoutes.js";

export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

export const app = express();

// Browsers may call this API only from the client address. Bodies are JSON
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use(roomRoutes);

// Express sends every error from the routes above here, so this stays last.
// It needs all four arguments to know that this is the error handler
app.use((error, req, res, next) => {
  // Too late to answer: let Express close the connection
  if (res.headersSent) return next(error);

  // The request itself could not be read, such as broken JSON
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: "Invalid request" });
  }

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});
