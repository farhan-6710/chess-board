// Runs before all tests (see bunfig.toml). The tests delete rooms, so they need a local
// Postgres database of their own:
//
//   createdb chess_board_test
//   DATABASE_URL=postgresql://localhost/chess_board_test bun run test
import { readFile } from "node:fs/promises";
import pg from "pg";

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "::1"];
const MIGRATION = new URL("../../migrations/001_rooms.sql", import.meta.url);

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "Tests need a local database: DATABASE_URL=postgresql://localhost/chess_board_test bun run test",
  );
}

// Ask pg which host it would really use: a URL can also name one in "?host="
const client = new pg.Client({ connectionString });
if (!LOCAL_HOSTS.includes(client.host)) {
  throw new Error("Tests delete rooms, so they run only on a localhost database. Nothing was changed.");
}

await client.connect();
await client.query("DROP TABLE IF EXISTS rooms");
await client.query(await readFile(MIGRATION, "utf8"));
await client.end();
