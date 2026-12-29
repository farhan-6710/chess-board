import { expect, test } from "bun:test";
import { applyMove, createGame, getLegalMoves } from "./rules.js";
import { gameFromFen } from "./fen.js";

const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// Published totals, from docs/CHESS_RULES.md. Never change a number to make a test pass
const POSITIONS = [
  { fen: START_FEN, totals: [20, 400, 8902, 197281] },
  {
    fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    totals: [48, 2039, 97862],
  },
  { fen: "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", totals: [14, 191, 2812, 43238] },
  {
    fen: "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1",
    totals: [6, 264, 9467],
  },
  {
    fen: "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8",
    totals: [44, 1486, 62379],
  },
];

function countLines(game, depth) {
  const moves = Object.keys(game.board).flatMap((from) => getLegalMoves(game, from));
  if (depth === 1) return moves.length;
  return moves.reduce((total, move) => total + countLines(applyMove(game, move), depth - 1), 0);
}

test("the FEN helper builds the same starting game as createGame", () => {
  expect(gameFromFen(START_FEN)).toEqual(createGame());
});

for (const { fen, totals } of POSITIONS) {
  totals.forEach((expected, index) => {
    const depth = index + 1;
    test(`perft depth ${depth} is ${expected}: ${fen}`, () => {
      expect(countLines(gameFromFen(fen), depth)).toBe(expected);
    }, 60_000);
  });
}
