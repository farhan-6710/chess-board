import { describe, expect, test } from "bun:test";
import { agreeDraw, applyMove, claimDraw, createGame, endGameAsLoss, getLegalMoves } from "./rules.js";
import { gameFromFen } from "./fen.js";

const ODD_VALUES = [
  undefined, null, true, 0, 42, NaN, "", "e", "e9", "i2", "E2", " e2", "e2 ", "e2\n", "e22",
  "__proto__", "constructor", "toString", "hasOwnProperty", [], ["e2"], {}, { from: "e2" },
  () => "e2", Symbol("e2"), 10n,
];

// Any attempt to change a frozen object throws, because modules run in strict mode
function deepFreeze(value) {
  if (value && typeof value === "object") Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
}

describe("unchecked input", () => {
  test("a move that isn't a move object is refused", () => {
    for (const move of [...ODD_VALUES, "e2e4", ["e2", "e4"]]) {
      expect(applyMove(createGame(), move)).toBeNull();
    }
    expect(applyMove(createGame())).toBeNull();
  });

  test("odd squares are refused", () => {
    for (const value of ODD_VALUES) {
      expect(applyMove(createGame(), { from: value, to: "e4" })).toBeNull();
      expect(applyMove(createGame(), { from: "e2", to: value })).toBeNull();
      expect(applyMove(createGame(), { from: value, to: value })).toBeNull();
      expect(getLegalMoves(createGame(), value)).toEqual([]);
    }
  });

  test("odd promotions are refused", () => {
    const game = gameFromFen("8/P6k/8/8/8/8/8/K7 w - - 0 1");
    for (const promotion of ODD_VALUES) {
      expect(applyMove(game, { from: "a7", to: "a8", promotion })).toBeNull();
    }
  });

  test("JSON with a __proto__ field is refused", () => {
    const move = JSON.parse('{"__proto__": {"from": "e2", "to": "e4"}}');
    expect(applyMove(createGame(), move)).toBeNull();
  });

  test("empty squares and impossible moves are refused", () => {
    expect(getLegalMoves(createGame(), "e4")).toEqual([]);
    expect(applyMove(createGame(), { from: "e4", to: "e5" })).toBeNull();
    expect(applyMove(createGame(), { from: "e2", to: "e5" })).toBeNull();
    expect(applyMove(createGame(), { from: "e2", to: "e2" })).toBeNull();
  });

  test("lastMove holds only the move, never extra fields", () => {
    const move = { from: "e2", to: "e4", promotion: undefined, id: 7, text: "<script>" };
    const { lastMove } = applyMove(createGame(), move);
    expect(Object.keys(lastMove)).toEqual(["from", "to"]);
  });
});

test("no function changes the state or move it was given", () => {
  // Castling, en passant, promotion and plain captures are all legal here
  const fens = [
    "r3k2r/1P6/8/3pP3/8/8/8/R3K2R w KQkq d6 0 5",
    "r3k2r/8/8/8/3pP3/8/1p6/R3K2R b KQkq e3 0 5",
  ];
  for (const fen of fens) {
    const game = deepFreeze(gameFromFen(fen));
    const before = JSON.stringify(game);
    for (const move of Object.keys(game.board).flatMap((from) => getLegalMoves(game, from))) {
      expect(applyMove(game, deepFreeze(move))).not.toBeNull();
    }
    agreeDraw(game);
    claimDraw(deepFreeze({ ...game, halfmoveClock: 100 }));
    endGameAsLoss(game, "white", "resignation");
    expect(JSON.stringify(game)).toBe(before);
  }
});

test("over long games, piece ids stay unique and stable and the state survives JSON", () => {
  // A small fixed number sequence, so a failure can be repeated
  let seed = 1;
  const pickFrom = (items) => {
    seed = (seed * 48271) % 2147483647;
    return items[seed % items.length];
  };

  for (let gameNumber = 0; gameNumber < 10; gameNumber += 1) {
    let game = createGame();
    const startingIds = new Set(Object.values(game.board).map((piece) => piece.id));
    while (!game.result && game.moveCount < 200) {
      const moves = Object.keys(game.board).flatMap((from) => getLegalMoves(game, from));
      const move = pickFrom(moves);
      const next = applyMove(game, move);
      const ids = Object.values(next.board).map((piece) => piece.id);

      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.every((id) => startingIds.has(id))).toBe(true);
      expect(next.board[move.to].id).toBe(game.board[move.from].id);
      expect(JSON.parse(JSON.stringify(next))).toEqual(next);
      game = next;
    }
  }
});
