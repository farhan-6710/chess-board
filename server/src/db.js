import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is missing. Copy .env.example to .env.local and fill it in.");
}

// TLS comes from the URL: sslmode=verify-full for Neon, nothing for a local Postgres.
// Never add `rejectUnauthorized: false`, which would turn off the certificate check
export const pool = new pg.Pool({ connectionString });

// Neon closes idle connections. Without this listener, that would crash the server
pool.on("error", (error) => {
  console.error("Idle database connection failed:", error.message);
});
