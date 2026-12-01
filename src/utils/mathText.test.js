import test from "node:test";
import assert from "node:assert/strict";
import { mathTextToSpeech, parseMathText } from "./mathText.js";

test("parseMathText parses simple fraction and mixed number", () => {
  assert.deepEqual(parseMathText("{1/2}"), [
    { type: "fraction", numerator: "1", denominator: "2" },
  ]);
  assert.deepEqual(parseMathText("1{1/2} kg"), [
    { type: "text", value: "1" },
    { type: "fraction", numerator: "1", denominator: "2" },
    { type: "text", value: " kg" },
  ]);
});

test("parseMathText parses multiple fractions and Vietnamese/English text", () => {
  assert.deepEqual(parseMathText("Tổng {a/b} + {3/4} = 1"), [
    { type: "text", value: "Tổng " },
    { type: "fraction", numerator: "a", denominator: "b" },
    { type: "text", value: " + " },
    { type: "fraction", numerator: "3", denominator: "4" },
    { type: "text", value: " = 1" },
  ]);
});

test("parseMathText keeps invalid, missing-part, nested, or overlong syntax as plain text", () => {
  assert.deepEqual(parseMathText("{/2}"), [{ type: "text", value: "{/2}" }]);
  assert.deepEqual(parseMathText("{1/}"), [{ type: "text", value: "{1/}" }]);
  assert.deepEqual(parseMathText("{1/2/3}"), [{ type: "text", value: "{1/2/3}" }]);
  assert.deepEqual(parseMathText("{{1}/2}"), [{ type: "text", value: "{{1}/2}" }]);
  assert.deepEqual(parseMathText("{unclosed/2"), [
    { type: "text", value: "{unclosed/2" },
  ]);
  const longPart = "a".repeat(21);
  assert.deepEqual(parseMathText(`{${longPart}/2}`), [
    { type: "text", value: `{${longPart}/2}` },
  ]);
});

test("parseMathText supports escaped brace \\{ and empty string", () => {
  assert.deepEqual(parseMathText("\\{a/b}"), [{ type: "text", value: "{a/b}" }]);
  assert.deepEqual(parseMathText(""), []);
  assert.deepEqual(parseMathText(null), []);
});

test("mathTextToSpeech converts fractions to spoken words", () => {
  assert.equal(mathTextToSpeech("1{1/2}", "phần"), "11 phần 2");
  assert.equal(mathTextToSpeech("{3/4}", "over"), "3 over 4");
});
