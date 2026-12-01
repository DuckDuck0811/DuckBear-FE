import test from "node:test";
import assert from "node:assert/strict";
import { getSymbolPaletteForSubject } from "./symbolPalettes.config.js";

test("getSymbolPaletteForSubject matches case-insensitively and trims whitespace", () => {
  const math1 = getSymbolPaletteForSubject("Toán");
  const math2 = getSymbolPaletteForSubject("  toán  ");
  const math3 = getSymbolPaletteForSubject("MATH");
  assert.ok(math1.length > 0);
  assert.deepEqual(math1, math2);
  assert.deepEqual(math1, math3);
});

test("getSymbolPaletteForSubject returns physics/chemistry and english palettes", () => {
  assert.ok(getSymbolPaletteForSubject("Vật lí").length > 0);
  assert.ok(getSymbolPaletteForSubject("Hóa học").length > 0);
  assert.ok(getSymbolPaletteForSubject("Tiếng Anh").length > 0);
});

test("getSymbolPaletteForSubject returns [] for unconfigured or empty subjects", () => {
  assert.deepEqual(getSymbolPaletteForSubject(""), []);
  assert.deepEqual(getSymbolPaletteForSubject(null), []);
  assert.deepEqual(getSymbolPaletteForSubject("Âm nhạc"), []);
});
