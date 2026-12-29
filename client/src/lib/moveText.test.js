import { expect, test } from "bun:test";
import { applyMove, createGame } from "../../../shared/chess/rules";
import { describeMove } from "./moveText";

// Plays "e2e4 d7d5" and describes the last move
function describeLast(text) {
  const moves = text.split(" ").map((move) => ({
    from: move.slice(0, 2),
    to: move.slice(2, 4),
    promotion: { q: "queen", n: "knight" }[move[4]],
  }));
  const previousGame = moves.slice(0, -1).reduce(applyMove, createGame());
  return describeMove({ previousGame, game: applyMove(previousGame, moves.at(-1)), name: "White" });
}

test("a move names the square and the piece", () => {
  expect(describeLast("e2e4")).toEqual({ title: "White played e4", description: "Pawn e2 to e4" });
});

test("a capture names the piece taken, also en passant", () => {
  expect(describeLast("e2e4 d7d5 e4d5").title).toBe("White took a pawn");
  expect(describeLast("e2e4 a7a6 e4e5 d7d5 e5d6").title).toBe("White took a pawn");
});

test("castling and promotion have their own words", () => {
  expect(describeLast("e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 e1g1").title).toBe("White castled");
  expect(describeLast("a2a4 b7b5 a4b5 a7a6 b5a6 c8b7 a6b7 b8c6 b7a8q")).toEqual({
    title: "White got a new queen",
    description: "Pawn b7 to a8",
  });
});
