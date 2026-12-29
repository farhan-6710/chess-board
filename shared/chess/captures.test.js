import { expect, test } from "bun:test";
import { applyMove, createGame, getLostPieces } from "./rules.js";

const move = (from, to, promotion) => ({ from, to, promotion });

test("nothing is lost at the start", () => {
  expect(getLostPieces(createGame(), "white")).toEqual([]);
  expect(getLostPieces(createGame(), "black")).toEqual([]);
});

test("lost pieces are counted by type, strongest first", () => {
  const moves = [
    move("e2", "e4"), move("d7", "d5"), move("e4", "d5"), move("d8", "d5"), move("b1", "c3"),
    move("d5", "g2"), move("f1", "g2"),
  ];
  const game = moves.reduce(applyMove, createGame());
  expect(getLostPieces(game, "black")).toEqual([{ type: "queen", count: 1 }, { type: "pawn", count: 1 }]);
  expect(getLostPieces(game, "white")).toEqual([{ type: "pawn", count: 2 }]);
});

test("en passant loses a pawn", () => {
  const moves = [move("e2", "e4"), move("a7", "a6"), move("e4", "e5"), move("d7", "d5"), move("e5", "d6")];
  expect(getLostPieces(moves.reduce(applyMove, createGame()), "black")).toEqual([{ type: "pawn", count: 1 }]);
});

test("a promoted pawn isn't lost until it is captured, and then counts as a pawn", () => {
  const promotion = [
    move("a2", "a4"), move("b7", "b5"), move("a4", "b5"), move("a7", "a6"), move("b5", "a6"),
    move("c8", "b7"), move("a6", "b7"), move("b8", "c6"), move("b7", "a8", "queen"),
  ].reduce(applyMove, createGame());
  expect(getLostPieces(promotion, "white")).toEqual([]);
  const captured = applyMove(promotion, move("d8", "a8"));
  expect(getLostPieces(captured, "white")).toEqual([{ type: "pawn", count: 1 }]);
});
