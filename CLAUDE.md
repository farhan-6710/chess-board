# Chess Board

Two-player chess: local on one device, or online in password-protected rooms.

**Status: built and tested.** What is still open: docs/TASKS.md.

## Stack
- `client/`: Vite, React (JavaScript only, no TypeScript), Tailwind 4, shadcn/ui, TanStack Query, axios, Motion (Framer Motion)
- `server/`: Express 5, Socket.IO, `pg` → Neon Postgres
- `shared/`: chess rules and constants both sides use; no dependencies
- Bun for installs, scripts and tests; oxlint for linting

SQL in `migrations/` is run by the owner in Neon. Never run it there yourself.

@docs/RULES.md

## Read when the task needs it
- Scope: docs/PROJECT.md
- Folders, data shapes, API, socket events, database, decisions: docs/ARCHITECTURE.md
- Chess behaviour: docs/CHESS_RULES.md
- UI work: docs/DESIGN.md
- What can go wrong, and what is tested: docs/EDGE_CASES.md
- Progress and file ownership: docs/TASKS.md

After every change, update docs/TASKS.md and any doc the change affects.
