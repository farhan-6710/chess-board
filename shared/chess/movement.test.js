import { describe, expect, test } from "bun:test";
import { applyMove, createGame, isInCheck } from "./rules.js";
import { gameFromFen, getTargets, playMoves } from "./fen.js";

function squares(text) {
  return text.split(" ").sort();
}

describe("how pieces move", () => {
  test("a bishop moves along diagonals, captures, and never passes a piece", () => {
    const game = gameFromFen("7k/8/1p3P2/8/3B4/8/1P6/K7 w - - 0 1");
    expect(getTargets(game, "d4")).toEqual(squares("b6 c5 e5 c3 e3 f2 g1"));
  });

  test("a rook moves along ranks and files, captures, and never passes a piece", () => {
    const game = gameFromFen("7k/8/3p4/8/1P1R4/8/3P4/K7 w - - 0 1");
    expect(getTargets(game, "d4")).toEqual(squares("d5 d6 d3 c4 e4 f4 g4 h4"));
  });

  test("a queen moves like a rook and a bishop together", () => {
    const game = gameFromFen("8/8/8/7k/8/8/1P6/QN5K w - - 0 1");
    expect(getTargets(game, "a1")).toEqual(squares("a2 a3 a4 a5 a6 a7 a8"));
    const openGame = gameFromFen("8/7k/8/8/8/2P5/8/Q1N4K w - - 0 1");
    expect(getTargets(openGame, "a1")).toEqual(squares("a2 a3 a4 a5 a6 a7 a8 b1 b2"));
  });

  test("a knight jumps over other pieces", () => {
    expect(getTargets(createGame(), "b1")).toEqual(["a3", "c3"]);
    const game = gameFromFen("7k/8/8/2ppp3/2pNp3/2ppp3/8/K7 w - - 0 1");
    expect(getTargets(game, "d4")).toEqual(squares("b3 b5 c2 c6 e2 e6 f3 f5"));
  });

  test("a pawn moves one square, or two from its starting square", () => {
    expect(getTargets(createGame(), "e2")).toEqual(["e3", "e4"]);
    expect(getTargets(playMoves(createGame(), "e2e3", "a7a6"), "e3")).toEqual(["e4"]);
    expect(getTargets(playMoves(createGame(), "e2e3"), "d7")).toEqual(["d5", "d6"]);
  });

  test("a pawn can't move onto or over a piece, and captures only diagonally forward", () => {
    const blocked = gameFromFen("7k/8/8/8/8/4p3/4P3/K7 w - - 0 1");
    expect(getTargets(blocked, "e2")).toEqual([]);
    const blockedLater = gameFromFen("7k/8/8/8/4p3/3n1N2/4P3/K7 w - - 0 1");
    expect(getTargets(blockedLater, "e2")).toEqual(["d3", "e3"]);
  });

  test("a king moves one square in any direction", () => {
    const game = gameFromFen("7k/8/8/8/3K4/8/P7/8 w - - 0 1");
    expect(getTargets(game, "d4")).toEqual(squares("c3 c4 c5 d3 d5 e3 e4 e5"));
  });

  test("only the player to move has moves", () => {
    expect(getTargets(createGame(), "e7")).toEqual([]);
    expect(applyMove(createGame(), { from: "e7", to: "e5" })).toBeNull();
  });

  test("a capture removes the piece and restarts the move counter", () => {
    const game = playMoves(createGame(), "e2e4", "d7d5", "g1f3", "g8f6", "e4d5");
    expect(game.board.d5.id).toBe("white-pawn-e2");
    expect(game.board.e4).toBeUndefined();
    expect(Object.keys(game.board)).toHaveLength(31);
    expect(game.halfmoveClock).toBe(0);
    expect(Object.values(game.positionCounts)).toEqual([1]);
  });
});

describe("king safety", () => {
  test("a pinned piece can move along the pin but can't expose its king", () => {
    const game = gameFromFen("4r2k/8/8/8/8/8/4R3/4K3 w - - 0 1");
    expect(getTargets(game, "e2")).toEqual(squares("e3 e4 e5 e6 e7 e8"));
    const pinnedKnight = gameFromFen("4r2k/8/8/8/8/8/4N3/4K3 w - - 0 1");
    expect(getTargets(pinnedKnight, "e2")).toEqual([]);
  });

  test("a pinned piece still gives check and still guards squares", () => {
    // The black rook on e5 is pinned to its king by the queen on e1
    const game = gameFromFen("4k3/8/8/4r2K/8/8/8/4Q3 w - - 0 1");
    expect(isInCheck(game, "white")).toBe(true);
    const guarded = gameFromFen("4k3/8/8/4r3/7K/8/8/4Q3 w - - 0 1");
    expect(getTargets(guarded, "h4")).toEqual(squares("g3 g4 h3"));
  });

  test("a check must be answered by capturing, blocking or moving the king", () => {
    const game = gameFromFen("4r2k/8/8/1B6/8/8/3P1P2/3QK3 w - - 0 1");
    expect(isInCheck(game, "white")).toBe(true);
    expect(getTargets(game, "b5")).toEqual(["e2", "e8"]);
    expect(getTargets(game, "d1")).toEqual(["e2"]);
    expect(getTargets(game, "d2")).toEqual([]);
    expect(getTargets(game, "e1")).toEqual(["f1"]);
  });

  test("double check can be answered only by a king move", () => {
    const game = gameFromFen("3qk3/8/5N2/8/8/8/8/4R1K1 b - - 0 1");
    // The queen could take the knight, but the rook would still give check
    expect(getTargets(game, "d8")).toEqual([]);
    expect(getTargets(game, "e8")).toEqual(["f7", "f8"]);
  });

  test("a king can't step back along the line of the piece checking it", () => {
    const rook = gameFromFen("7k/8/8/8/r3K3/8/8/8 w - - 0 1");
    expect(getTargets(rook, "e4")).toEqual(squares("d3 e3 f3 d5 e5 f5"));
    const bishop = gameFromFen("7k/1b6/8/8/4K3/8/P7/8 w - - 0 1");
    expect(getTargets(bishop, "e4")).toEqual(squares("d3 d4 e3 e5 f4 f5"));
    const queen = gameFromFen("7k/8/8/8/q3K3/8/8/8 w - - 0 1");
    expect(getTargets(queen, "e4")).toEqual(squares("d5 e5 e3 f3 f5 d3"));
  });

  test("kings can never stand next to each other", () => {
    const game = gameFromFen("8/8/8/3k4/8/3K4/P7/8 w - - 0 1");
    expect(getTargets(game, "d3")).toEqual(squares("c2 c3 d2 e2 e3"));
  });
});
