import { expect, test } from "bun:test";
import {
  createPlayerToken,
  createRoomId,
  hashPassword,
  hashToken,
  isCorrectPassword,
  isCorrectToken,
  parseRoomId,
} from "./credentials.js";

test("a password matches only its own hash, and equal passwords get different hashes", async () => {
  const hash = await hashPassword("secret");
  expect(hash).not.toContain("secret");
  expect(await hashPassword("secret")).not.toBe(hash);
  expect(await isCorrectPassword("secret", hash)).toBe(true);
  expect(await isCorrectPassword("Secret", hash)).toBe(false);
});

test("a token is 32 random bytes and matches only its own hash", () => {
  const token = createPlayerToken();
  expect(Buffer.from(token, "base64url")).toHaveLength(32);
  expect(createPlayerToken()).not.toBe(token);
  expect(isCorrectToken(token, hashToken(token))).toBe(true);
  expect(isCorrectToken(createPlayerToken(), hashToken(token))).toBe(false);
});

test("a token that isn't text, or an empty seat, never matches", () => {
  for (const token of [undefined, null, 5, {}, ["a"], ""]) {
    expect(isCorrectToken(token, hashToken("a"))).toBe(false);
  }
  expect(isCorrectToken("a", null)).toBe(false);
});

test("room IDs have 6 characters without look-alikes", () => {
  for (let i = 0; i < 1000; i++) {
    expect(createRoomId()).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
  }
});

test("parseRoomId cleans what was typed and refuses anything else", () => {
  expect(parseRoomId("  k7m2qx ")).toBe("K7M2QX");
  for (const value of ["", "K7M2Q", "K7M2QXX", "K7M2Q0", "K7M2Q\0", undefined, null, 5, {}]) {
    expect(parseRoomId(value)).toBeNull();
  }
});
