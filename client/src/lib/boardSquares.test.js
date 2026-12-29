import { expect, test } from "bun:test";
import { getArrowTarget, getBoardRows, getSquarePosition, isDarkSquare } from "./boardSquares";

test("the chosen colour is at the bottom", () => {
  expect(getBoardRows("white")[7][0]).toBe("a1");
  expect(getBoardRows("black")[7][0]).toBe("h8");
  expect(getSquarePosition("a1", "white")).toEqual({ row: 7, column: 0 });
  expect(getSquarePosition("a1", "black")).toEqual({ row: 0, column: 7 });
});

test("a1 is dark and h1 is light", () => {
  expect(isDarkSquare("a1")).toBe(true);
  expect(isDarkSquare("h1")).toBe(false);
});

test("arrow keys follow the screen, stop at the edge and ignore other keys", () => {
  expect(getArrowTarget("ArrowUp", "e2", "white")).toBe("e3");
  expect(getArrowTarget("ArrowUp", "e2", "black")).toBe("e1");
  expect(getArrowTarget("ArrowLeft", "a1", "white")).toBe("a1");
  expect(getArrowTarget("Enter", "e2", "white")).toBe(null);
});
