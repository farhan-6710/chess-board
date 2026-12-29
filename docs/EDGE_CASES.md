# Edge cases

Tick a case only when it has been tested. **T** means an automated test, **B** means checked in a real browser.

## Chess
- [x] T: a pinned piece can't expose its king; it may move along the pin
- [x] T: double check can be answered only by a king move
- [x] T: a king can't step back along the line of the rook, bishop or queen checking it
- [x] T: kings can never stand next to each other
- [x] T: en passant is refused when removing both pawns exposes the king along the rank
- [x] T: en passant can capture the pawn that is giving check
- [x] T: en passant expires after one move
- [x] T: castling is refused out of, through and into check, and when a piece is between
- [x] T: castling is allowed when only the rook or the b-file square is attacked
- [x] T: castling rights are lost when the rook is captured, even if another rook moves to its corner
- [x] T: promotion works with a capture, gives check at once, and can give mate or stalemate
- [x] T: a promotion move without a chosen piece is refused, as is a promotion piece on any other move
- [x] T: checkmate on the 75th move is a win, not a draw
- [x] T: positions with different castling or real en passant rights aren't repetitions
- [x] T: two knights against a king isn't a dead position
- [x] T: no move is accepted after the game ends
- [x] T: lost pieces are right after en passant, and a promoted pawn isn't lost until it is captured
- [x] T: `applyMove` never changes the state it was given

## Rooms
- [x] T: wrong password, unknown room, full room, and missing or non-text password each give their own error
- [x] T: two people joining at the same moment: one gets the seat, the other gets 409
- [x] T: room IDs work in lower case and with spaces around them
- [x] T: a new room ID that already exists is generated again
- [x] B: opening your own room link takes you to your seat, not the join form
- [x] B: a saved seat for a deleted room is cleared, with a clear message
- [x] T: too many password attempts give 429

## Online play
- [x] T: moves are refused out of turn, for the opponent's pieces, before the guest joins, and after the end
- [x] T: the same move sent twice is played once
- [x] T: a broken payload gets an error answer and doesn't crash the server
- [x] T: a move racing a resignation: only one is saved
- [x] B: a refused move goes back to the server's position with a toast
- [x] B: refresh or lost network during a game: same seat, same position after reconnecting
- [x] B: disconnecting during your own turn, and during the opponent's
- [x] T: a server restart during a game loses nothing
- [x] T: the same seat in two tabs: both update; closing one doesn't show the player as disconnected
- [x] T: a win can't be claimed before 60 seconds, or after the opponent returns
- [x] T: after a server restart, the 60 seconds are counted from the restart
- [x] T: a draw offer ends when the opponent moves, declines, or the game ends
- [x] T, B: a declined draw offer tells the player who made it
- [x] B: a database failure while connecting keeps the seat and offers "Try again"
- [x] T: a rematch needs both players and swaps colours
- [x] T: old rooms are deleted; active ones aren't

## Interface
- [x] B: tapping another of your own pieces changes the selection
- [x] B: cancelling promotion leaves the pawn where it was
- [x] B: flipping the board while a piece is selected keeps the selection
- [x] B: a promotion dialog closes if the game ends while it is open
- [x] B: refreshing a local game keeps it; damaged saved data starts a new game
- [x] B: blocked `localStorage` doesn't break the app
- [x] B: leaving asks first during a game, but not after it ends
- [x] B: the browser Back button during an online game doesn't resign; the seat can be reopened
- [x] B: 320px phone, phone on its side, tablet, desktop: the whole board is visible
- [x] B: black and white pieces have the same size and shape, and look the same on light and dark squares, in every theme
- [x] B: all five types of taken pieces fit at 320px, on a phone on its side, on a tablet and on a desktop
- [x] B: a toast for every move, but not after a refresh, a new game or the last move
- [x] B: banners with buttons fit on a 320px phone and on a phone on its side
- [x] B: a game page that fails to download shows "This page didn't load", and reloading recovers
- [x] B: reduced motion, keyboard-only play, light and dark, every board and piece theme

Checked on 29 December 2026 with a local Postgres. Online games had one player in Chrome and one in the desktop app's built-in browser. Sizes below desktop were checked only in the built-in browser. Reduced motion and blocked storage were simulated inside the page.
