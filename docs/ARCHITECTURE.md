# Architecture

How the app fits together. Scope: [PROJECT.md](PROJECT.md). UI: [DESIGN.md](DESIGN.md). Chess: [CHESS_RULES.md](CHESS_RULES.md).

## Overview
```
client/ (Vite + React :5173)                  server/ (Express + Socket.IO :4000)
  pages → hooks → services (axios) ──HTTP──▶  room routes ──┐
  useRoomSocket ◀────────Socket.IO────────▶   game sockets ─┴─ pg ─▶ Neon Postgres
          └──────── both import shared/ (chess rules and constants) ────────┘
```
- The server decides every online move. The client uses the same rules to show legal moves and to move the piece at once, before the server answers.
- The database holds the only copy of an online game. The server keeps no game in memory, so a restart loses nothing.

## Folders
```
chess-board/
├── shared/                     No dependencies, no React, no Express
│   ├── chess/
│   │   ├── constants.js        COLORS, PIECE_TYPES, PROMOTION_TYPES, GAME_END_REASON
│   │   ├── rules.js            Public API: the only chess file other code imports functions from
│   │   ├── board.js            Starting position and square helpers
│   │   ├── attacks.js          Is this square attacked? Is this king in check?
│   │   ├── pieceMoves.js       How each piece moves, before king safety
│   │   ├── specialMoves.js     Castling and en passant
│   │   ├── captures.js         Which pieces a colour has lost
│   │   ├── draws.js            Repetition, move counters, dead positions
│   │   └── *.test.js           fen.js is a helper used only by tests
│   ├── roomLimits.js           Room ID length, password lengths, wait before "Claim win"
│   └── socketEvents.js         Socket event names
├── server/test/                Helpers for the server tests
├── server/src/
│   ├── index.js                Starts HTTP and Socket.IO
│   ├── app.js                  Express app, CORS, error handler
│   ├── db.js                   pg Pool
│   ├── rooms/                  roomRoutes, roomQueries, credentials, rateLimits, toRoomState, staleRooms
│   └── game/                   gameSockets, socketAuth, seats, sendRoom, moveHandler, drawHandlers, endGameHandlers,
│                               presence
├── client/
│   ├── brand_manifest.js       Name, tagline, colours, board and piece themes
│   ├── public/                 favicon.svg
│   └── src/
│       ├── main.jsx, router.jsx, Providers.jsx, index.css
│       ├── boardThemes.css     Board and piece theme tokens
│       ├── gameLayout.css      Where the board, players and actions sit at each screen size
│       ├── toasts.css          Where toasts sit, so they never cover the board or a button
│       ├── lib/                Plain functions: boardSquares, focusBoard, gameText, getErrorMessage, moveText, roomForm,
│       │                       roomUpdates, savedGame, storage, and utils (shadcn's `cn`)
│       ├── pages/              HomePage, LocalGamePage, OnlineGamePage, NotFoundPage, ErrorPage
│       ├── components/
│       │   ├── home/           ModeCard, BoardArtwork, MultiplayerDialog, CreateRoomForm, JoinRoomForm, FormField,
│       │   │                   SubmitButton
│       │   ├── board/          Chessboard, BoardSquare, BoardPiece, PromotionDialog
│       │   ├── pieces/         King, Queen, Rook, Bishop, Knight, Pawn, PieceFoot, PieceIcon
│       │   ├── game/           GameLayout, PlayerBar, LostPieces, GameStatus, GameControls, GameMenu,
│       │   │                   LocalGameMenu, GameOverDialog, ConfirmDialog
│       │   ├── room/           OnlineRoom, OnlineGame, OnlineGameMenu, OnlineGameOver, WaitingRoom,
│       │   │                   JoinRoomScreen, RoomSkeleton, RoomError, Banner, ConnectionBanner,
│       │   │                   DrawOfferBanner, OpponentAwayBanner, getRoomBanner, getRematchState
│       │   ├── layout/         AppHeader, Logo, SettingsSheet, ThemePicker, ThemePreview
│       │   ├── shared/         Phantom, ErrorMessage, Toast
│       │   └── ui/             Generated shadcn/ui (not hand-edited, except the pointer cursor in button.jsx)
│       ├── hooks/              useRoom, useRoomSocket, useCreateRoom, useJoinRoom, useLocalGame, useBoardSelection,
│       │                       useBoardThemes, useToast, useMoveToast
│       ├── services/           rooms.js
│       └── constants/          API.js, queryKeys.js, routes.js, storageKeys.js
├── migrations/001_rooms.sql
└── docs/
```
`shared/` is plain source, not a package: the client reaches it through the `@shared/*` alias, the server by relative path.

## Pages
| URL | Page |
|---|---|
| `/` | `HomePage` |
| `/local` | `LocalGamePage` |
| `/rooms/:roomId` | `OnlineGamePage`. With no saved seat for this room, it shows the join form, so the link can be shared |
| any other | `NotFoundPage` |

The two game pages are downloaded when they are first opened; the previous page stays until then. If that download fails, `ErrorPage` offers a reload.

## Shared data shapes
Plain JavaScript objects. Everything can be saved as JSON.

```js
// Colours: "white", "black". Squares: "a1" to "h8"
// Piece types: "king", "queen", "rook", "bishop", "knight", "pawn"

// Piece. `id` never changes, even on promotion, so the UI can follow a piece as it moves
{ id: "white-pawn-e2", type: "pawn", color: "white" }

// Move. `promotion` ("queen", "rook", "bishop" or "knight") exists only on promotion moves
{ from: "e7", to: "e8", promotion: "queen" }

// GameState
{
  board: { e1: piece, e2: piece },          // empty squares are missing
  turn: "white",
  castlingRights: {
    white: { kingside: true, queenside: true },
    black: { kingside: true, queenside: true },
  },
  enPassantTarget: null,                    // or the square the pawn skipped, such as "e3"
  halfmoveClock: 0,                         // single moves since a capture or pawn move
  positionCounts: { [positionKey]: 1 },     // restarted after a capture or pawn move
  moveCount: 0,                             // single moves played
  lastMove: null,                           // or a Move
  result: null,                             // or { winner: "white" | "black" | null, reason }
}
```
`reason` is one of `GAME_END_REASON` in `shared/chess/constants.js`: `checkmate`, `resignation`, `abandonment`, `stalemate`, `dead-position`, `agreement`, `threefold-repetition`, `fifty-moves`, `fivefold-repetition`, `seventy-five-moves`.

### `shared/chess/rules.js`
| Function | Returns |
|---|---|
| `createGame()` | A new `GameState` |
| `getOppositeColor(color)` | The other colour |
| `getLostPieces(game, color)` | The pieces that colour has lost: `[{ type, count }]`, strongest first. Worked out from piece ids, so nothing extra is saved. A captured promoted piece counts as a pawn |
| `getLegalMoves(game, from)` | Array of moves. A promotion appears as four moves |
| `applyMove(game, move)` | A new `GameState`, or `null` when illegal. Never changes `game`. Any input is safe, because the server passes it unchecked moves |
| `isInCheck(game, color)` | `true` or `false` |
| `getClaimableDraw(game)` | `"threefold-repetition"`, `"fifty-moves"` or `null` |
| `claimDraw(game)` | A finished `GameState`, or `null` |
| `agreeDraw(game)` | A finished `GameState`, or `null` before both sides have moved |
| `endGameAsLoss(game, loser, reason)` | A finished `GameState`, or `null` after the end. A draw when the other side has only a king |

### Room data
```js
// Answer to creating or joining a room
{ roomId: "K7M2QX", playerToken: "..." }

// RoomState
{
  roomId, yourColor, opponentJoined,
  connected: { white: true, black: false },
  game,                                     // GameState
  drawOfferedBy, rematchRequestedBy,        // a colour or null
  version,
}

// Ack: { ok: true } or { ok: false, error: "message" }
```
Socket event names come from `SOCKET_EVENTS` in `shared/socketEvents.js`, never typed by hand.

## HTTP API
| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/rooms` | `{ password }` | `201 { roomId, playerToken }` | 400, 429 |
| POST | `/rooms/:roomId/join` | `{ password }` | `200 { roomId, playerToken }` | 400, 401 wrong password, 404, 409 full, 429 |
| GET | `/rooms/:roomId` | header `Authorization: Bearer <playerToken>` | `200 RoomState` | 401, 404 |

As in Cafe Portal, success returns the data itself and errors return `{ "error": "message" }`. Unexpected errors return 500 with a general message; details go only to the server log. Passwords are 4 to 64 characters. A full room answers 409 before the password is checked, so it never tells whether the password was right.

## Socket events
The client connects with `auth: { roomId, playerToken }`.

A refused connection carries `error.data.status` in the client's `connect_error` event, with the same meaning as in the HTTP API:

| Status | Meaning | What the client does |
|---|---|---|
| 404 | No such room | Clears the seat and says that the room is gone |
| 401 | No seat in this room | Clears the seat and shows the join form |
| 500 | The server's own problem | Keeps the seat and offers "Try again" |

Without a status the server wasn't reached: the client shows "reconnecting" and Socket.IO keeps trying.

| Client sends | Data | Allowed when |
|---|---|---|
| `move:make` | `{ from, to, promotion, moveCount }` | Your turn, `moveCount` matches, move is legal, both players have joined |
| `draw:claim` | none | Your turn and a draw is claimable |
| `draw:offer` | none | Both sides have moved and no offer is open |
| `draw:respond` | `{ accept: boolean }` | The opponent has offered |
| `game:resign` | none | Game in progress |
| `game:claim-win` | none | Opponent has been disconnected for 60 seconds |
| `game:rematch` | none | Game over and both connected. It starts when both have asked |

Every event is answered with an `Ack`. The server sends one event, `room:updated`, carrying a full `RoomState`. It goes to both players after every change, and to a player on each connection.

### How a move travels
1. The client applies the move to its cached `RoomState` and sends `move:make`.
2. The server reads the room, checks turn, `moveCount` and legality, then saves with `WHERE id = $1 AND version = $2`.
3. No row saved means something else changed first: the server answers with an error.
4. Saved: both players get `room:updated`.
5. On an error, or no answer in 5 seconds, the client refetches the room and shows a toast.

The client ignores a `room:updated` with a lower version than it has. With an equal version it takes only `connected`, so a presence update can't undo a move still being saved. The board is locked while disconnected.

An offer to draw stays open when the player who made it moves. It closes when the opponent declines or moves instead; the client sees `drawOfferedBy` become `null` while the game goes on, and tells the player that the offer was declined.

The client counts the 60 seconds before "Claim win" from when it learns that the opponent is away, because `RoomState` doesn't say since when. After a refresh it counts from the start again. The server's own count doesn't change.

## Database
```sql
CREATE TABLE rooms (
  id TEXT PRIMARY KEY,
  password_hash TEXT NOT NULL,
  creator_token_hash TEXT NOT NULL,
  guest_token_hash TEXT,
  creator_color TEXT NOT NULL CHECK (creator_color IN ('white', 'black')),
  game JSONB NOT NULL,
  draw_offered_by TEXT CHECK (draw_offered_by IN ('white', 'black')),
  rematch_requested_by TEXT CHECK (rematch_requested_by IN ('white', 'black')),
  version INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX rooms_updated_at_idx ON rooms (updated_at);
```
- `game` is the whole `GameState`. There is no status column: waiting means no guest, finished means `game.result` is set.
- A rematch flips `creator_color` and starts a new `game`.
- Joining is one `UPDATE ... WHERE guest_token_hash IS NULL`, so two people can't take the same seat.
- At startup and every hour, the server deletes rooms with no guest after 1 hour and all rooms after 24 hours without a change.

## Client state
| State | Where |
|---|---|
| Online room | TanStack Query cache, filled by `GET /rooms/:roomId`, then updated by the socket |
| Local game | `useState` in `useLocalGame`, saved in `localStorage` so a refresh keeps it |
| Seat token | `localStorage`, one key per room, so closing the tab doesn't lose the seat |
| Board and piece theme | `data-board` and `data-pieces` on `<html>`, read by CSS, saved in `localStorage` |
| Light or dark | next-themes |

## Security
- Room passwords are hashed with scrypt and a random salt. Player tokens are 32 random bytes, stored only as SHA-256 hashes.
- Create and join are each limited to 20 requests per 15 minutes per IP address. Behind a proxy, set Express `trust proxy` to the real number of proxies first; otherwise all players share one limit.
- Room IDs are 6 random characters without look-alikes (0/O, 1/I).
- SQL is always parameterized. CORS, for HTTP and sockets, allows only `CLIENT_ORIGIN`.
- `DATABASE_URL` exists only in `server/.env.local`. Its certificate is checked, unlike in Cafe Portal.
- A token identifies a seat, not a person. Anyone who can read this browser's storage can play that seat.

## Environment
| File | Variable |
|---|---|
| `client/.env.local` | `VITE_API_URL` (default `http://localhost:4000`) |
| `server/.env.local` | `DATABASE_URL`, `PORT` (default 4000), `CLIENT_ORIGIN` (default `http://localhost:5173`) |

## Decisions
| Decision | Why |
|---|---|
| Socket.IO, not plain WebSockets | Reconnecting, heartbeats, rooms and acks are built in; we'd write all of them by hand |
| One full `room:updated`, not many small events | Reconnecting and normal play use the same path; the two screens can't drift apart |
| Store `GameState`, not a move list | No replay needed. The cost is no game history, which is out of scope |
| One table | A room has exactly one current game |
| `rules.js` plus small files beside it | One file would be several hundred lines; the limit is 120 |
| Server split into folders, unlike Cafe Portal's single file | Sockets and HTTP are separate jobs, and agents can work without touching the same file |
| Vite app follows Trail for structure | Cafe Portal uses Next.js; Trail is the owner's Vite app. API, services and server patterns follow Cafe Portal |
| JavaScript only, no TypeScript | The owner's decision: easier to read, same as Cafe Portal. Tests, lint and server checks on input do the work types would have done |
| No Zustand | Nothing needs it |
| Hand-run SQL migrations | Same as Cafe Portal: the owner runs them in Neon |
| Bun, `bun test`, oxlint | Bun as in Cafe Portal; tests and lint as in Trail |
