import { expect, test } from "bun:test";
import { GAME_END_REASON } from "../../../shared/chess/constants";
import { applyMove, createGame } from "../../../shared/chess/rules";
import { getAnnouncement, getResultReason, getResultTitle } from "./gameText";

test("every way to end a game has its own words", () => {
  const texts = Object.values(GAME_END_REASON).map((reason) => getResultReason({ winner: null, reason }));
  expect(new Set(texts).size).toBe(texts.length);
  expect(texts).not.toContain("The game is over.");
});

test("titles speak to the player reading them", () => {
  const result = { winner: "white", reason: "checkmate" };
  expect(getResultTitle(result)).toBe("White wins");
  expect(getResultTitle(result, "white")).toBe("You win");
  expect(getResultTitle(result, "black")).toBe("You lose");
  expect(getResultTitle({ winner: null, reason: "stalemate" }, "black")).toBe("It's a draw");
});

test("moves and check are announced", () => {
  const moves = [
    { from: "e2", to: "e4" },
    { from: "f7", to: "f5" },
    { from: "d1", to: "h5" },
  ];
  const game = moves.reduce(applyMove, createGame());
  expect(getAnnouncement(game)).toBe("White queen d1 to h5. Check. Black to move.");
});
