# Design

Brand values live in `client/brand_manifest.js`; `client/src/index.css` (interface) and `client/src/boardThemes.css` (board and pieces) repeat them as tokens. Change them together.

## Direction
A chess club in the evening: bottle green, cream, a little brass. The board is the brightest and largest thing on every game screen; everything else stays quiet.

- **Name:** Rookery. **Tagline:** "Pull up a chair."
- **Logo:** a rook made of simple shapes, with one square of the board cut out of its base. The favicon is the same rook without the wordmark.
- **Voice:** short and plain. "Your turn", "Black's turn", "Check", "Waiting for your opponent".

## Colours
| Token | Light | Dark (default) |
|---|---|---|
| `background` | `#eef1ea` | `#121a16` |
| `card` | `#fbfcf8` | `#1a2520` |
| `foreground` | `#17211b` | `#edf0e6` |
| `muted-foreground` | `#536058` | `#a3b0a7` |
| `primary` | `#1f5a41` | `#d9b566` |
| `primary-foreground` | `#ffffff` | `#17211b` |
| `border` | `#cfd6cc` | `#2c3a33` |
| `destructive` (also check) | `#b3261e` | `#f0716a` |

| Board theme | Light square | Dark square |
|---|---|---|
| Baize (default) | `#e9ead6` | `#5f8a6b` |
| Walnut | `#ecd9b9` | `#a8754c` |
| Slate | `#dde2e6` | `#74879a` |

| Piece theme | White fill / outline | Black fill and outline / inner line |
|---|---|---|
| Boxwood (default) | `#fbf3dd` / `#3a2c1c` | `#33261d` / `#f0e2c4` |
| Club | `#ffffff` / `#1c1c1c` | `#1c1c1c` / `#f2f2f2` |
| Porcelain | `#ffffff` / `#1f3a6b` | `#1f3a6b` / `#eaf0fb` |

Every piece has a dark outline of the same width, so black and white pieces have exactly the same size and shape on every square. Black pieces also have a thin light line, always inside the outline. A light line on the outer edge would disappear into a light square, and a line added around the piece would make black look heavier.

## Type
Headings: Bricolage Grotesque. Body: Figtree. Both bundled with the app, not loaded from Google. Room IDs are large, spaced apart, and use equal-width digits.

## Pieces
Six handmade SVG components on a 45 by 45 grid, one shape per piece type, coloured by CSS variables. One set of shapes with three colour themes. No icon library supplies a chess piece. Lucide is for interface icons only.

## Layout
| Width | Game screen |
|---|---|
| Phone or tablet, upright | Opponent bar, board, your bar, then actions. The board is full width on phones and limited by height, so nothing scrolls |
| Landscape window at least 64rem wide | Board on the left at full available height; a narrow panel on the right with players, status and actions |
| Phone on its side | As above, with the header in the panel so the board gets the full height |

- Beside each player are the pieces they have taken, each on its own small square with a count, strongest first.
- The game menu is in the header, beside Settings. Only what is needed during play stays by the board: whose turn it is, "Claim draw", "Play again" and "Flip board".
- The home screen shows the board artwork beside three large options; on phones the options come first.
- Touch targets are at least 44px. Board squares are about 40px on a 320px phone, which is the one exception.

## Board
| State | Look |
|---|---|
| Selected | Tinted square |
| Legal move | Small dot in the centre |
| Legal capture | Ring around the piece |
| Last move | Soft tint on both squares |
| Check | Red glow under the king, plus the word "Check" in the status |
| Keyboard focus | Clear outline |

Coordinates sit inside the edge squares and follow a board flip. Online, your own colour starts at the bottom. Local play flips only when asked.

## Motion
| What | How |
|---|---|
| Move, castling rook, board flip | Slide, 180ms ease-out |
| Capture | Captured piece fades and shrinks, 150ms |
| Check | The glow pulses once |
| Every move | A toast with the piece, who moved and where, such as "Black played g5", for 2.2 seconds |
| Piece taken, turn change | The taken piece and the "Turn" label pop in |
| Home and dialogs | Rise and fade once, from Eat Rrite's `reveal-rise`: `cubic-bezier(0.215, 0.61, 0.355, 1)`, shortened to 500ms |

Input is never blocked by an animation. With reduced motion, everything changes at once.

## Components from shadcn/ui
| Component | Use |
|---|---|
| Dialog | Create or join, promotion, game over |
| Sheet | Settings: board, pieces, light or dark |
| Dropdown Menu | "Menu" in the header (only the icon on smaller screens): offer or agree a draw, resign, restart, leave |
| Alert Dialog | Confirm leave, resign or restart |
| Sonner | Toasts: moves, room ID copied, move refused, draw declined, coming soon. Shown with `useToast`: `showToast({ title, description, icon, tone })`. One at a time, never over the board or a button |

## States
- **Loading:** Phantom UI over the real layout, as in Trail.
- **Waiting:** room ID with copy and share, "Waiting for your opponent".
- **Error:** what happened and what to do next. A missing room offers "Back to home". A page that fails to load offers "Reload".
- **Banners:** one at a time, for a lost connection, an absent opponent or a draw offer. On narrow phones the icon is left out and the buttons may go under the text, always together.
- **Disconnected:** a banner; the board is locked. When the opponent is away, the banner offers "Claim win" after 60 seconds.
- **Game over:** result and reason in words, then "Play again" and "Home". It can be closed to look at the final position.

## Accessibility
- The board is a grid: arrow keys move, Enter or Space selects, Escape cancels.
- Each square has a label such as "e4, white pawn, legal capture". Moves, check and results are announced to screen readers.
- Nothing is shown by colour alone. Text contrast is at least 4.5:1.
