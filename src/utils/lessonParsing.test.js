import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parseVocabulary,
  splitPracticeAnswerText,
  getTtsLangForSubject,
} from "./lessonParsing.js";

describe("parseVocabulary", () => {
  it("parses English vocabulary with pos and Ví dụ / VD / e.g.", () => {
    const input = `
      community (n): cộng đồng. Ví dụ: Our community is friendly.
      - volunteer (v): tình nguyện. VD: I volunteer on Sundays.
      happy (adj) – vui vẻ. e.g.: She looks happy.
    `;
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 3);
    assert.equal(plainLines.length, 0);
    assert.equal(cards[0].word, "community");
    assert.equal(cards[0].pos, "n");
    assert.equal(cards[0].meaning, "cộng đồng");
    assert.equal(cards[0].example, "Our community is friendly.");
  });

  it("parses lines without part of speech and without example", () => {
    const input = "apple: quả táo\nbanana – quả chuối\norange - quả cam";
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 3);
    assert.equal(plainLines.length, 0);
    assert.equal(cards[0].pos, "");
    assert.equal(cards[1].meaning, "quả chuối");
  });

  it("handles unknown/mixed section with non-matching lines safely", () => {
    const input = `
      Chủ đề lạ không có tiêu đề chuẩn
      2 + 3 = 5
      book (n): quyển sách
      pen (n): cái bút
    `;
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 2);
    assert.equal(plainLines.length, 2);
  });

  it("returns 0 cards for Math section", () => {
    const input = "Tính nhẩm:\n1 + 1 = 2\n2 + 3 = 5\nEm hãy đếm số quả táo.";
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 0);
    assert.equal(plainLines.length, 4);
  });
});

describe("splitPracticeAnswerText", () => {
  it("splits inline Vietnamese ĐÁP ÁN: 1. ..., 2. ... (case-insensitive)", () => {
    const input = "1. She ___ to school.\n2. They ___ happy.\nĐÁP ÁN: 1. goes, 2. are";
    const res = splitPracticeAnswerText(input);
    assert.equal(res.questionText, "1. She ___ to school.\n2. They ___ happy.");
    assert.equal(res.answerText, "1. goes, 2. are");
  });

  it("splits lowercase đáp án on its own line", () => {
    const input = "Câu 1: 1 + 1 = ?\nđáp án:\nCâu 1: 2";
    const res = splitPracticeAnswerText(input);
    assert.equal(res.questionText, "Câu 1: 1 + 1 = ?");
    assert.equal(res.answerText, "Câu 1: 2");
  });

  it("splits English Answer Key / Key", () => {
    const input = "Q1: Choose A or B.\nAnswer Key: A";
    const res = splitPracticeAnswerText(input);
    assert.equal(res.questionText, "Q1: Choose A or B.");
    assert.equal(res.answerText, "A");
  });

  it("returns answerText = null when no answer header exists", () => {
    const input = "Câu 1: Em hãy viết 3 số chẵn.";
    const res = splitPracticeAnswerText(input);
    assert.equal(res.questionText, input);
    assert.equal(res.answerText, null);
  });
});

describe("getTtsLangForSubject", () => {
  it("returns en-US for English subjects and vi-VN otherwise", () => {
    assert.equal(getTtsLangForSubject("Tiếng Anh"), "en-US");
    assert.equal(getTtsLangForSubject("English Grade 5"), "en-US");
    assert.equal(getTtsLangForSubject("Toán"), "vi-VN");
    assert.equal(getTtsLangForSubject(""), "vi-VN");
  });
});
