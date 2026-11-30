import test from "node:test";
import assert from "node:assert/strict";
import {
  extractFlashcardsFromLessonSections,
  parseBulkFlashcardLines,
} from "./flashcardParsing.js";

test("parseBulkFlashcardLines parses front | back | example and dedupes", () => {
  const input = `
    community (n) | cộng đồng | Our community is friendly.
    hello | xin chào
    COMMUNITY (N) | trùng lặp
    invalid line without separator
  `;
  const res = parseBulkFlashcardLines(input);
  assert.equal(res.cards.length, 2);
  assert.deepEqual(res.cards[0], {
    front: "community (n)",
    back: "cộng đồng",
    example: "Our community is friendly.",
  });
  assert.deepEqual(res.cards[1], {
    front: "hello",
    back: "xin chào",
    example: "",
  });
  assert.deepEqual(res.invalidLines, ["invalid line without separator"]);
});

test("extractFlashcardsFromLessonSections extracts >= 3 vocab items and formats front", () => {
  const sections = [
    {
      questionBody: [
        "community (n): cộng đồng. Ví dụ: Our community is friendly.",
        "volunteer (v): tình nguyện. e.g.: Students volunteer every summer.",
        "donate: quyên góp",
      ].join("\n"),
    },
  ];
  const cards = extractFlashcardsFromLessonSections(sections);
  assert.equal(cards.length, 3);
  assert.equal(cards[0].front, "community (n)");
  assert.equal(cards[0].back, "cộng đồng");
  assert.equal(cards[0].example, "Our community is friendly.");
  assert.equal(cards[2].front, "donate");
  assert.equal(cards[2].back, "quyên góp");
});

test("extractFlashcardsFromLessonSections returns [] when < 3 items (e.g. Math lesson)", () => {
  const sections = [
    {
      questionBody: "Bài 1: Tính tổng 2 + 3 = 5\nBài 2: Tính hiệu 7 - 4 = 3",
    },
  ];
  const cards = extractFlashcardsFromLessonSections(sections);
  assert.equal(cards.length, 0);
});
