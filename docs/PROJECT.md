# Project

A polished two-player chess app: play on one device, or online in a password-protected room.

Product name: **Rookery**. The folder is `chess-board`.

## Home screen
| Option | What it does |
|---|---|
| Multiplayer | Create a room (get a room ID to share) or join one with its ID and password |
| Local multiplayer | Two players share one device |
| Practice | Shows a "Coming soon" toast |

## In scope
- All FIDE moves: normal moves, captures, castling, en passant, promotion
- Check, checkmate, stalemate, and the draws listed in [CHESS_RULES.md](CHESS_RULES.md)
- Legal-move dots, capture rings, last-move highlight, check highlight, board flip, turn indicator
- Online play: automatic colours, live moves, reconnecting, resign, draw offer, rematch with colours swapped
- Board themes, piece colour themes, light and dark mode
- Phone, tablet and desktop layouts; keyboard play; reduced motion

## Out of scope
Chat, spectators, tournaments, leaderboards, accounts, computer opponent, clocks, move list or notation, undo, sounds, drag and drop (pieces move by tap, click or keyboard).

## Done means
Rules proven by automated tests, both modes played through in a real browser, and lint, tests and build all passing. Progress: [TASKS.md](TASKS.md).
