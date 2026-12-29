# Rookery

Two-player chess: local on one device, or online in password-protected rooms.

- `client/`: Vite, React, Tailwind, shadcn/ui
- `server/`: Express, Socket.IO, Postgres (Neon)
- `shared/`: chess rules and constants used by both

JavaScript only, no TypeScript.

How it fits together: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Setup

You need [Bun](https://bun.sh).

```sh
(cd shared && bun install)
(cd server && bun install && cp .env.example .env.local)
(cd client && bun install && cp .env.example .env.local)
```

Create a Neon project, run `migrations/001_rooms.sql` in its SQL editor, and put the connection string in `server/.env.local`.

| File | Variable | Default |
|---|---|---|
| `server/.env.local` | `DATABASE_URL` | none |
| | `PORT` | `4000` |
| | `CLIENT_ORIGIN` | `http://localhost:5173` |
| `client/.env.local` | `VITE_API_URL` | `http://localhost:4000` |

## Commands

Run each inside its folder.

| Command | `client/` | `server/` | `shared/` |
|---|---|---|---|
| `bun run dev` | http://localhost:5173 | http://localhost:4000 | |
| `bun run lint` | yes | yes | yes |
| `bun run test` | yes | yes | yes |
| `bun run build` | yes | | |
| `bun run start` | | yes | |

The server's tests need a local Postgres database of their own. They delete its `rooms` table, and they refuse to run on any other machine's database:

```sh
createdb chess_board_test
DATABASE_URL=postgresql://localhost/chess_board_test bun run test
```
