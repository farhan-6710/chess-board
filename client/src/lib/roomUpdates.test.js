import { expect, test } from "bun:test";
import { isDrawDeclined, mergeFetchedRoom, mergeSocketRoom, undoMove } from "./roomUpdates";

const BOTH = { white: true, black: true };
const ALONE = { white: true, black: false };
const makeRoom = (version, moveCount, connected = BOTH) => ({ version, game: { moveCount }, connected });

test("a socket update: newer wins, older is ignored, equal changes only who is connected", () => {
  const current = makeRoom(3, 5);
  expect(mergeSocketRoom(undefined, current)).toBe(current);
  expect(mergeSocketRoom(current, makeRoom(4, 6, ALONE))).toEqual(makeRoom(4, 6, ALONE));
  expect(mergeSocketRoom(current, makeRoom(2, 4, ALONE))).toBe(current);
  expect(mergeSocketRoom(current, makeRoom(3, 4, ALONE))).toEqual(makeRoom(3, 5, ALONE));
});

test("a fetched room never brings back an older version, and keeps who is connected", () => {
  const current = makeRoom(3, 5, ALONE);
  const nobody = { white: false, black: false };
  expect(mergeFetchedRoom(current, makeRoom(2, 4, nobody))).toBe(current);
  expect(mergeFetchedRoom(current, makeRoom(3, 4, nobody))).toEqual(makeRoom(3, 4, ALONE));
  expect(mergeFetchedRoom(undefined, makeRoom(3, 4, nobody))).toEqual(makeRoom(3, 4, nobody));
});

test("undoing a move keeps newer versions and the newest presence", () => {
  const before = makeRoom(3, 4);
  expect(undoMove(makeRoom(3, 5, ALONE), before)).toEqual(makeRoom(3, 4, ALONE));
  const newer = makeRoom(4, 5);
  expect(undoMove(newer, before)).toBe(newer);
  expect(undoMove(undefined, before)).toBeUndefined();
});

test("a draw offer is declined only when it closes without ending the game", () => {
  const offered = { version: 3, yourColor: "white", drawOfferedBy: "white", game: { result: null } };
  const declined = { ...offered, version: 4, drawOfferedBy: null };
  expect(isDrawDeclined(offered, declined)).toBe(true);
  expect(isDrawDeclined(undefined, declined)).toBe(false);
  // Your own move keeps the offer open
  expect(isDrawDeclined(offered, { ...offered, version: 4 })).toBe(false);
  expect(isDrawDeclined(offered, { ...declined, game: { result: { winner: null } } })).toBe(false);
  // The opponent's own offer, and a rematch that started while you were disconnected
  expect(isDrawDeclined({ ...offered, drawOfferedBy: "black" }, declined)).toBe(false);
  expect(isDrawDeclined(offered, { ...declined, yourColor: "black" })).toBe(false);
});
