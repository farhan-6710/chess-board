import { expect, test } from "bun:test";
import { applyMove, createGame } from "../../../shared/chess/rules";
import { isGameState } from "./savedGame";

const game = applyMove(createGame(), { from: "e2", to: "e4" });

test("accepts a real game after saving and loading", () => {
  expect(isGameState(createGame())).toBe(true);
  expect(isGameState(JSON.parse(JSON.stringify(game)))).toBe(true);
});

test("refuses damaged games", () => {
  const { e8: blackKing, ...boardWithoutKing } = game.board;
  const damagedGames = [
    null,
    [],
    "game",
    {},
    { ...game, board: null },
    { ...game, board: boardWithoutKing },
    { ...game, board: { ...game.board, e5: blackKing } },
    { ...game, board: { ...game.board, z9: game.board.a1 } },
    { ...game, board: { ...game.board, e5: { id: "x", type: "dragon", color: "white" } } },
    { ...game, turn: "red" },
    { ...game, castlingRights: {} },
    { ...game, enPassantTarget: 3 },
    { ...game, halfmoveClock: -1 },
    { ...game, positionCounts: null },
    { ...game, moveCount: "1" },
    { ...game, lastMove: { from: "e2", to: "e3" } },
    { ...game, lastMove: undefined },
    { ...game, result: { winner: "white", reason: "magic" } },
  ];
  for (const damaged of damagedGames) expect(isGameState(damaged)).toBe(false);
});
