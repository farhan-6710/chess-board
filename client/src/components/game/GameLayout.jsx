import AppHeader from "@/components/layout/AppHeader";

// The game screen for local and online play. It sizes the board so nothing scrolls: see
// gameLayout.css. `menu` goes into the header. `banner` is optional and sits
// above the board
export default function GameLayout({ menu, banner, opponentBar, board, playerBar, controls }) {
  return (
    <main className="game-layout" data-banner={Boolean(banner)}>
      <AppHeader className="game-header">{menu}</AppHeader>
      {banner && <div className="game-banner">{banner}</div>}
      <div className="game-opponent">{opponentBar}</div>
      <div className="game-board">{board}</div>
      <div className="game-player">{playerBar}</div>
      <div className="game-controls">{controls}</div>
    </main>
  );
}
