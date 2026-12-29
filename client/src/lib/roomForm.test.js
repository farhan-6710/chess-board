import { expect, test } from "bun:test";
import { cleanRoomId, getPasswordError, getRoomIdError } from "./roomForm";

test("room IDs are trimmed and upper-cased", () => {
  expect(cleanRoomId("  k7m2qx ")).toBe("K7M2QX");
});

test("room IDs have six characters", () => {
  expect(getRoomIdError("K7M2QX")).toBe(null);
  expect(getRoomIdError("")).toBeString();
  expect(getRoomIdError("K7M")).toBeString();
});

test("passwords have 4 to 64 characters", () => {
  expect(getPasswordError("abc")).toBeString();
  expect(getPasswordError("abcd")).toBe(null);
  expect(getPasswordError("a".repeat(64))).toBe(null);
  expect(getPasswordError("a".repeat(65))).toBeString();
});
