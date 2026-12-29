import { describe, expect, test } from "bun:test";
import {
  agreeDraw,
  applyMove,
  claimDraw,
  createGame,
  endGameAsLoss,
  getClaimableDraw,
  getLegalMoves,
  isInCheck,
} from "./rules.js";
import { gameFromFen, playMoves } from "./fen.js";

const KNIGHTS_OUT_AND_BACK = ["g1f3", "g8f6", "f3g1", "f6g8"];

function repeat(moves, times) {
  return Array(times).fill(moves).flat();
}

describe("checkmate and stalemate", () => {
  test("checkmate ends the game at once", () => {
    const game = playMoves(createGame(), "f2f3", "e7e5", "g2g4", "d8h4");
    expect(game.result).toEqual({ winner: "black", reason: "checkmate" });
    expect(isInCheck(game, "white")).toBe(true);
  });

  test("no legal move without check is stalemate", () => {
    const game = playMoves(gameFromFen("7k/8/6K1/8/8/8/8/5Q2 w - - 0 1"), "f1f7");
    expect(game.result).toEqual({ winner: null, reason: "stalemate" });
  });
});

describe("move counters", () => {
  test("a draw can be claimed after 50 moves by each side, not before", () => {
    const game = gameFromFen("7k/8/8/8/8/8/8/R3K3 w - - 98 80");
    const early = playMoves(game, "a1a2");
    expect(getClaimableDraw(early)).toBeNull();
    expect(claimDraw(early)).toBeNull();
    const ready = playMoves(early, "h8g8");
    expect(ready.result).toBeNull();
    expect(getClaimableDraw(ready)).toBe("fifty-moves");
    expect(claimDraw(ready)).toEqual({ ...ready, result: { winner: null, reason: "fifty-moves" } });
  });

  test("a pawn move restarts the counter", () => {
    const game = gameFromFen("7k/8/8/8/8/8/P7/R3K3 w - - 99 80");
    const next = playMoves(game, "a2a3");
    expect(next.halfmoveClock).toBe(0);
    expect(getClaimableDraw(next)).toBeNull();
  });

  test("the game is drawn after 75 moves by each side", () => {
    const game = gameFromFen("7k/8/8/8/8/8/8/R3K3 w - - 148 100");
    const almost = playMoves(game, "a1a2");
    expect(almost.result).toBeNull();
    const end = playMoves(almost, "h8g8");
    expect(end.result).toEqual({ winner: null, reason: "seventy-five-moves" });
  });

  test("checkmate on the 75th move is a win, and stalemate stays a stalemate", () => {
    const mate = playMoves(gameFromFen("7k/8/6K1/8/8/8/8/R7 w - - 149 100"), "a1a8");
    expect(mate.result).toEqual({ winner: "white", reason: "checkmate" });
    const stalemate = playMoves(gameFromFen("7k/8/6K1/8/8/8/8/5Q2 w - - 149 100"), "f1f7");
    expect(stalemate.result).toEqual({ winner: null, reason: "stalemate" });
  });
});

describe("repetition", () => {
  test("the starting position counts, so its second return can be claimed", () => {
    const twice = playMoves(createGame(), ...KNIGHTS_OUT_AND_BACK);
    expect(getClaimableDraw(twice)).toBeNull();
    const three = playMoves(twice, ...KNIGHTS_OUT_AND_BACK);
    expect(three.result).toBeNull();
    expect(getClaimableDraw(three)).toBe("threefold-repetition");
    expect(claimDraw(three).result).toEqual({ winner: null, reason: "threefold-repetition" });
    // The claim is lost once the position is left
    expect(getClaimableDraw(playMoves(three, "e2e4"))).toBeNull();
  });

  test("the fifth time is an automatic draw", () => {
    const moves = repeat(KNIGHTS_OUT_AND_BACK, 4);
    const almost = playMoves(createGame(), ...moves.slice(0, -1));
    expect(almost.result).toBeNull();
    const end = playMoves(almost, moves.at(-1));
    expect(end.result).toEqual({ winner: null, reason: "fivefold-repetition" });
  });

  test("identical pieces may swap places", () => {
    // The knights end on each other's squares: the same position under the rules
    const start = gameFromFen("7k/8/8/8/8/8/4K3/1N3N2 w - - 0 1");
    const moves = ["b1d2", "h8g8", "f1e3", "g8h8", "d2f1", "h8g8", "e3c2", "g8h8", "c2a3", "h8g8"];
    const swapped = playMoves(start, ...moves, "a3b1", "g8h8");
    expect(swapped.board.b1.id).toBe("white-knight-f1");
    expect(Object.values(swapped.positionCounts)).toContain(2);
  });

  test("positions with different castling rights are different", () => {
    const start = gameFromFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const cycle = ["a1b1", "a8b8", "b1a1", "b8a8"];
    expect(getClaimableDraw(playMoves(start, ...repeat(cycle, 2)))).toBeNull();
    const three = playMoves(start, ...repeat(cycle, 3));
    expect(getClaimableDraw(three)).toBe("threefold-repetition");
  });

  test("a real en passant right makes a position different", () => {
    const start = playMoves(gameFromFen("4k3/8/8/8/3p4/8/4P3/4K3 w - - 0 1"), "e2e4");
    const cycle = ["e8e7", "e1e2", "e7e8", "e2e1"];
    expect(getClaimableDraw(playMoves(start, ...repeat(cycle, 2)))).toBeNull();
    const three = playMoves(start, ...repeat(cycle, 3));
    expect(getClaimableDraw(three)).toBe("threefold-repetition");
  });

  test("an en passant square nobody can legally use changes nothing", () => {
    const noPawn = playMoves(gameFromFen("4k3/8/8/p7/8/8/4P3/4K3 w - - 0 1"), "e2e4");
    const cycle = ["e8e7", "e1e2", "e7e8", "e2e1"];
    expect(noPawn.enPassantTarget).toBe("e3");
    const repeated = playMoves(noPawn, ...repeat(cycle, 2));
    expect(getClaimableDraw(repeated)).toBe("threefold-repetition");

    // Capturing on c6 would expose the white king along the rank
    const pinned = playMoves(gameFromFen("7k/2p5/8/KP5r/8/8/8/8 b - - 0 1"), "c7c5");
    const pinnedCycle = ["a5a4", "h8g8", "a4a5", "g8h8"];
    const pinnedRepeated = playMoves(pinned, ...repeat(pinnedCycle, 2));
    expect(getClaimableDraw(pinnedRepeated)).toBe("threefold-repetition");
  });
});

describe("dead positions", () => {
  // White's king takes the rook on b2, which leaves the pieces under test
  function resultAfterCapture(rank8, rank1) {
    return playMoves(gameFromFen(`${rank8}/8/8/8/8/8/1r6/${rank1} w - - 0 1`), "a1b2").result;
  }
  const DEAD = { winner: null, reason: "dead-position" };

  test("only kings, or one bishop or knight, is a draw", () => {
    expect(resultAfterCapture("7k", "K7")).toEqual(DEAD);
    expect(resultAfterCapture("7k", "K5N1")).toEqual(DEAD);
    expect(resultAfterCapture("7k", "K5B1")).toEqual(DEAD);
    expect(resultAfterCapture("n6k", "K7")).toEqual(DEAD);
  });

  test("bishops that all stand on one square colour are a draw", () => {
    // c8, f1 and h1 are light; f8 and g1 are dark
    expect(resultAfterCapture("2b4k", "K4B2")).toEqual(DEAD);
    expect(resultAfterCapture("2b4k", "K4B1B")).toEqual(DEAD);
    expect(resultAfterCapture("5b1k", "K4B2")).toBeNull();
  });

  test("two knights, bishop and knight, a pawn, a rook or a queen play on", () => {
    expect(resultAfterCapture("7k", "K4NN1")).toBeNull();
    expect(resultAfterCapture("n6k", "K5N1")).toBeNull();
    expect(resultAfterCapture("7k", "K4BN1")).toBeNull();
    expect(resultAfterCapture("7k", "K5R1")).toBeNull();
    expect(resultAfterCapture("7k", "K4Q2")).toBeNull();
    const pawn = gameFromFen("7k/7p/8/8/8/8/1r6/K7 w - - 0 1");
    expect(playMoves(pawn, "a1b2").result).toBeNull();
  });
});

describe("agreement, resignation and abandonment", () => {
  test("a draw can be agreed only after both sides have moved", () => {
    const one = playMoves(createGame(), "e2e4");
    expect(agreeDraw(createGame())).toBeNull();
    expect(agreeDraw(one)).toBeNull();
    const two = playMoves(one, "e7e5");
    expect(agreeDraw(two)).toEqual({ ...two, result: { winner: null, reason: "agreement" } });
  });

  test("the other side wins", () => {
    const game = createGame();
    const resigned = endGameAsLoss(game, "white", "resignation");
    expect(resigned).toEqual({ ...game, result: { winner: "black", reason: "resignation" } });
    const left = endGameAsLoss(game, "black", "abandonment");
    expect(left.result).toEqual({ winner: "white", reason: "abandonment" });
  });

  test("it is a draw when the other side has only a king", () => {
    const game = gameFromFen("7k/8/8/8/8/8/8/R3K3 w - - 0 1");
    const draw = endGameAsLoss(game, "white", "resignation");
    expect(draw.result).toEqual({ winner: null, reason: "resignation" });
    expect(endGameAsLoss(game, "black", "abandonment").result.winner).toBe("white");
  });
});

test("nothing can be played, claimed or agreed after the game ends", () => {
  const repeated = playMoves(createGame(), ...repeat(KNIGHTS_OUT_AND_BACK, 2));
  const ended = [
    playMoves(createGame(), "f2f3", "e7e5", "g2g4", "d8h4"),
    claimDraw(repeated),
    agreeDraw(repeated),
    endGameAsLoss(repeated, "white", "resignation"),
  ];
  for (const game of ended) {
    expect(Object.keys(game.board).flatMap((from) => getLegalMoves(game, from))).toEqual([]);
    expect(applyMove(game, { from: "b1", to: "c3" })).toBeNull();
    expect(getClaimableDraw(game)).toBeNull();
    expect(claimDraw(game)).toBeNull();
    expect(agreeDraw(game)).toBeNull();
    expect(endGameAsLoss(game, "black", "resignation")).toBeNull();
  }
});
