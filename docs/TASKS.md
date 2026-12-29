# Tasks

The central progress tracker, kept by the coordinator. Tick a box only after a real test. Edge cases: [EDGE_CASES.md](EDGE_CASES.md).

## 1. Planning
- [x] Read Cafe Portal (rules, API, server), Trail (Vite, Phantom UI) and Eat Rrite (reveal animation)
- [x] Read the FIDE Laws of Chess
- [x] Write the docs and `CLAUDE.md`
- [x] Owner approved the architecture, name and design direction (29 December 2026)

## 2. Foundation (one agent, before all others)
- [x] Git repository, `.gitignore`, `.env.example` files, README
- [x] `client/`, `server/`, `shared/` set up; lint, test and build run
- [x] `rules.js` functions declared
- [x] `migrations/001_rooms.sql`
- [x] Converted from TypeScript to JavaScript only (owner's decision, 29 December 2026)

## 3. Parallel work
| Agent | Owns | Delivers |
|---|---|---|
| Chess engine | `shared/chess/` | Every rule in CHESS_RULES.md, all chess edge cases tested, perft totals match |
| Frontend | `client/` except the multiplayer files below | Brand, logo, favicon, pieces, board, home, settings, local game, every state |
| Backend | `server/src/app.js`, `db.js`, `rooms/` | Room API, hashing, rate limits, cleanup, tests on local Postgres |

- [x] Chess engine: 77 tests pass, all perft totals match
- [x] Frontend: 14 client tests pass; local play, themes, layouts and keyboard checked in a browser
- [x] Backend: 29 tests pass on a local Postgres (not Neon)

## 4. Multiplayer (needs backend and engine)
Owns `server/src/index.js`, `server/src/game/`, `client/src/components/room/`, `client/src/pages/OnlineGamePage.jsx`, `client/src/hooks/useRoom.js` and `useRoomSocket.js`.
- [x] Socket server: 69 server tests pass on a local Postgres, 40 of them for online play
- [x] Online game page, reconnecting, draw offer, claim win, rematch: played against a scripted opponent

## 5. Integration, documentation and QA (one session, which also does section 6)
- [x] Integration: one copy of the room limits and of "the other colour" in `shared/`, game pages loaded when opened, draw-declined notice, page for a failed download
- [x] QA: docs compared with code, EDGE_CASES.md updated; 81 shared, 18 client and 69 server tests pass

## 6. Browser testing
Against a local Postgres, not Neon. Details at the end of EDGE_CASES.md.
- [x] Local game: every special move, mate, and every draw except fivefold repetition (automated test only)
- [x] Online game: one player in Chrome, one in a second browser, also with the production build
- [x] Reconnecting, wrong password, full room
- [x] Phone, tablet, desktop; themes; reduced motion; console and network clean
- [x] Problems found: draw banner too wide at 320px, notices over the board, home cards tight at 320px. Fixed and tested again
- [x] Owner's feedback (29 December 2026): taken pieces beside each player, original piece style kept after two other versions were tried, `useToast` and a toast for every move, menu in the header, "Black's turn", pointer cursor on buttons
- [ ] Native share sheet on a phone
- [ ] A real phone

Known limits:
- After a refresh, "Claim win" waits a full minute again. Fixing it needs the time of the disconnect in `RoomState`
- The main client bundle is about 595 kB (190 kB compressed), so Vite prints a size warning
- `index.css` and `gameLayout.css` are over the 120-line rule

## 7. Delivery
- [x] Neon project `chess-board` (Singapore) created and `001_rooms.sql` applied by the coordinator at the owner's request; `server/.env.local` set up
- [x] Online game tested against Neon: created, joined, refreshed and played to checkmate, one player in Chrome and one in the built-in browser
- [x] GitHub repository: `chess-board`, public (owner's choice)
- [x] Checked for secrets, pushed to `main`; a fresh clone installs, lints, tests (shared, client) and builds
- [x] Final report
