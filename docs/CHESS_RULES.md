# Chess rules

What the engine implements. Source: [FIDE Laws of Chess, in effect from 1 January 2023](https://handbook.fide.com/chapter/E012023). A search on 29 December 2026 found no approved newer edition. Article numbers are in brackets.

## Movement
| Piece | Rule |
|---|---|
| Bishop, rook, queen | Any distance along diagonals; ranks and files; or both. Never over another piece (3.2 to 3.5) |
| Knight | Two squares one way and one to the side; other pieces don't block it (3.6) |
| Pawn | One square forward if empty; two from its starting square if both are empty; captures one square diagonally forward (3.7) |
| King | One square in any direction, or castling (3.8) |

- A piece can't move onto its own colour. Moving onto an opponent's piece captures it (3.1).
- No move may leave or put your own king in check (3.9.2).
- A pinned piece still gives check and still attacks squares (3.1.2, 3.9).

## En passant (3.7.3.1)
When a pawn has just advanced two squares and lands beside an enemy pawn, that pawn may capture it as if it had moved one. Only on the very next move, and only if your own king isn't left in check.

## Promotion (3.7.3.3)
A pawn reaching the last rank becomes a queen, rook, bishop or knight in the same move. Captured pieces don't limit the choice, so two queens are allowed.

## Castling (3.8.2)
The king moves two squares toward a rook, and the rook lands on the square the king crossed.

| Blocked | When |
|---|---|
| For the rest of the game | That king or that rook has moved, or that rook was captured |
| For now | The king is in check; the square it crosses or lands on is attacked; or any piece stands between king and rook |

The rook may be attacked, and on the queenside the b-file square may be attacked: neither stops castling.

## End of the game
| Result | When | How it happens here |
|---|---|---|
| Checkmate (5.1.1) | In check with no legal move | Automatic, win |
| Stalemate (5.2.1) | Not in check, no legal move | Automatic, draw |
| Dead position (5.2.2) | Neither side can ever give mate | Automatic, draw. See limits |
| Fivefold repetition (9.6.1) | Same position five times | Automatic, draw |
| 75 moves (9.6.2) | 75 moves by each side without a capture or pawn move | Automatic, draw. Checkmate on the last move wins instead |
| Threefold repetition (9.2) | Same position three times | The player to move may claim |
| 50 moves (9.3) | 50 moves by each side without a capture or pawn move | The player to move may claim |
| Agreement (5.2.3) | Both agree, after both have moved | Offer and accept online; one confirmation in local play |
| Resignation (5.1.2) | A player resigns, or leaves an online game | Loss, but a draw if the opponent has only a king |
| Abandonment | Opponent disconnected for 60 seconds and the other player claims | House rule, not FIDE. Win, but a draw if the claimant has only a king |

**Same position (9.2.3):** same player to move, same pieces on the same squares, and the same possible moves. So castling rights count, and an en passant square counts only if a pawn could legally capture there.

## Limits, on purpose
- Dead positions are detected for king against king, king and one bishop or knight against king, and kings with only bishops that all stand on one square colour. Other dead positions, such as fully locked pawns, end by repetition or the 75-move rule.
- After a resignation or abandonment, only a lone king counts as unable to win. Rarer cases aren't detected.
- A draw claim uses the position on the board. Claiming with a move you're about to play (9.2.1, 9.3.1) isn't supported: play the move, and the opponent may then claim, or you may on your next turn if it still applies.
- No clocks, touch-move rule or arbiter penalties.

## Proof
The engine counts every possible line to a fixed depth and compares the totals with well-known published values ("perft"):

| Position | Depth | Expected |
|---|---|---|
| Start | 1, 2, 3, 4 | 20, 400, 8902, 197281 |
| `r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1` | 1, 2, 3 | 48, 2039, 97862 |
| `8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1` | 1, 2, 3, 4 | 14, 191, 2812, 43238 |
| `r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1` | 1, 2, 3 | 6, 264, 9467 |
| `rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8` | 1, 2, 3 | 44, 1486, 62379 |
