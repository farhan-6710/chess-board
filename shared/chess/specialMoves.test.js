import { describe, expect, test } from "bun:test";
import { applyMove, createGame, getLegalMoves, isInCheck } from "./rules.js";
import { gameFromFen, getTargets, playMoves } from "./fen.js";

describe("en passant", () => {
  test("the target is the skipped square after any double step", () => {
    const game = playMoves(createGame(), "e2e4");
    expect(game.enPassantTarget).toBe("e3");
    expect(playMoves(game, "c7c5").enPassantTarget).toBe("c6");
    expect(playMoves(game, "c7c6").enPassantTarget).toBeNull();
  });

  test("both colours can capture, and the passed pawn disappears", () => {
    const white = playMoves(createGame(), "e2e4", "a7a6", "e4e5", "d7d5", "e5d6");
    expect(white.board.d6.id).toBe("white-pawn-e2");
    expect(white.board.d5).toBeUndefined();
    expect(Object.keys(white.board)).toHaveLength(31);

    const black = playMoves(createGame(), "a2a3", "e7e5", "a3a4", "e5e4", "d2d4", "e4d3");
    expect(black.board.d3.id).toBe("black-pawn-e7");
    expect(black.board.d4).toBeUndefined();
  });

  test("it expires after one move", () => {
    const game = playMoves(createGame(), "e2e4", "a7a6", "e4e5", "d7d5", "a2a3", "a6a5");
    expect(applyMove(game, { from: "e5", to: "d6" })).toBeNull();
  });

  test("it is refused when removing both pawns exposes the king along the rank", () => {
    const game = gameFromFen("7k/8/8/KPp4r/8/8/8/8 w - c6 0 1");
    expect(getTargets(game, "b5")).toEqual(["b6"]);
  });

  test("it can capture the pawn that is giving check", () => {
    const game = gameFromFen("7k/8/8/3pP3/4K3/8/8/8 w - d6 0 1");
    expect(isInCheck(game, "white")).toBe(true);
    expect(getTargets(game, "e5")).toEqual(["d6"]);
  });

  test("only a pawn captures this way", () => {
    const game = gameFromFen("7k/8/8/3pP3/8/8/8/K2Q4 w - d6 0 1");
    expect(getTargets(game, "d1")).not.toContain("d6");
  });
});

describe("castling", () => {
  test("the king moves two squares and the rook lands on the square it crossed", () => {
    const game = gameFromFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const kingside = playMoves(game, "e1g1", "e8c8");
    expect(kingside.board.f1.id).toBe("white-rook-h1");
    expect(kingside.board.d8.id).toBe("black-rook-a8");
    expect(Object.keys(kingside.board).sort()).toEqual(["a1", "c8", "d8", "f1", "g1", "h8"]);

    const queenside = playMoves(game, "e1c1", "e8g8");
    expect(Object.keys(queenside.board).sort()).toEqual(["a8", "c1", "d1", "f8", "g8", "h1"]);
  });

  test("it is refused out of, through and into check", () => {
    const outOf = gameFromFen("4k3/8/8/4r3/8/8/8/R3K2R w KQ - 0 1");
    const through = gameFromFen("4k3/8/8/3r1r2/8/8/8/R3K2R w KQ - 0 1");
    const into = gameFromFen("4k3/8/8/2r3r1/8/8/8/R3K2R w KQ - 0 1");
    for (const game of [outOf, through, into]) {
      expect(getTargets(game, "e1")).not.toContain("g1");
      expect(getTargets(game, "e1")).not.toContain("c1");
    }
  });

  test("it is refused while any piece stands between king and rook", () => {
    for (const rank of ["RN2K1NR", "R1B1KB1R", "R2QKn1R", "Rn2K1nR"]) {
      const game = gameFromFen(`4k3/8/8/8/8/8/8/${rank} w KQ - 0 1`);
      expect(getTargets(game, "e1")).not.toContain("g1");
      expect(getTargets(game, "e1")).not.toContain("c1");
    }
  });

  test("it is allowed when only the rook or the b-file square is attacked", () => {
    const rooks = gameFromFen("r3k2r/8/8/8/8/8/8/R3K2R w KQ - 0 1");
    expect(getTargets(rooks, "e1")).toEqual(expect.arrayContaining(["c1", "g1"]));
    const bFile = gameFromFen("1r2k3/8/8/8/8/8/8/R3K3 w Q - 0 1");
    expect(getTargets(bFile, "e1")).toContain("c1");
  });

  test("rights are lost for good when the king or that rook moves", () => {
    const game = gameFromFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const kingMoved = playMoves(game, "e1e2", "h8g8", "e2e1", "g8h8");
    expect(kingMoved.castlingRights).toEqual({
      white: { kingside: false, queenside: false },
      black: { kingside: false, queenside: true },
    });
    expect(getTargets(kingMoved, "e1")).not.toContain("g1");
    expect(getTargets(playMoves(game, "a1b1", "a8b8", "b1a1", "b8a8"), "e1")).toContain("g1");
    expect(getTargets(playMoves(game, "a1b1", "a8b8", "b1a1", "b8a8"), "e1")).not.toContain("c1");
  });

  test("the right is lost when the rook is captured, even if another rook takes its corner", () => {
    const game = gameFromFen("4k3/8/8/8/8/7R/6b1/4K2R b K - 0 1");
    const captured = playMoves(game, "g2h1");
    expect(captured.castlingRights.white.kingside).toBe(false);
    const replaced = playMoves(captured, "h3h1", "e8d8");
    expect(replaced.board.h1.id).toBe("white-rook-h3");
    expect(applyMove(replaced, { from: "e1", to: "g1" })).toBeNull();
  });
});

describe("promotion", () => {
  test("it appears as four moves and offers a second queen", () => {
    const game = gameFromFen("8/P6k/8/8/8/8/8/KQ6 w - - 0 1");
    expect(getLegalMoves(game, "a7")).toEqual([
      { from: "a7", to: "a8", promotion: "queen" },
      { from: "a7", to: "a8", promotion: "rook" },
      { from: "a7", to: "a8", promotion: "bishop" },
      { from: "a7", to: "a8", promotion: "knight" },
    ]);
    for (const type of ["queen", "rook", "bishop", "knight"]) {
      const { a8 } = playMoves(game, `a7a8 ${type}`).board;
      expect(a8).toEqual({ id: "white-pawn-a7", type, color: "white" });
    }
  });

  test("black promotes on the first rank", () => {
    const game = gameFromFen("k7/8/8/8/8/8/p6K/8 b - - 0 1");
    expect(playMoves(game, "a2a1 rook").board.a1.type).toBe("rook");
  });

  test("it works with a capture and gives check at once", () => {
    const game = gameFromFen("1n5k/P7/8/8/8/8/8/K7 w - - 0 1");
    const next = playMoves(game, "a7b8 queen");
    expect(next.board.b8.id).toBe("white-pawn-a7");
    expect(isInCheck(next, "black")).toBe(true);
    expect(next.lastMove).toEqual({ from: "a7", to: "b8", promotion: "queen" });
  });

  test("it can give checkmate or stalemate", () => {
    const mate = playMoves(gameFromFen("7k/P7/6K1/8/8/8/8/8 w - - 0 1"), "a7a8 queen");
    expect(mate.result).toEqual({ winner: "white", reason: "checkmate" });
    const game = gameFromFen("8/5P1k/5K2/8/8/8/8/8 w - - 0 1");
    const stalemate = playMoves(game, "f7f8 queen");
    expect(stalemate.result).toEqual({ winner: null, reason: "stalemate" });
    expect(playMoves(game, "f7f8 rook").result).toBeNull();
  });

  test("it is refused without a valid piece, and a piece is refused on any other move", () => {
    const game = gameFromFen("8/P6k/8/8/8/8/8/K7 w - - 0 1");
    for (const promotion of [undefined, null, "", "king", "pawn", "Queen", "constructor", ["queen"]]) {
      expect(applyMove(game, { from: "a7", to: "a8", promotion })).toBeNull();
    }
    expect(applyMove(game, { from: "a7", to: "a8" })).toBeNull();
    expect(applyMove(game, { from: "a1", to: "a2", promotion: "queen" })).toBeNull();
    expect(applyMove(createGame(), { from: "e2", to: "e4", promotion: "queen" })).toBeNull();
  });
});
