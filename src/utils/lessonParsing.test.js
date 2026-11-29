import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parseVocabulary,
  splitPracticeAnswerText,
  getTtsLangForSubject,
} from "./lessonParsing.js";

describe("parseVocabulary", () => {
  it("parses standard format with pos and Ví dụ", () => {
    const input = `
      community (n): cộng đồng. Ví dụ: Our community is friendly.
      - volunteer (v): tình nguyện. VD: I volunteer on Sundays.
      happy (adj) – vui vẻ. e.g.: She looks happy.
    `;
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 3);
    assert.equal(plainLines.length, 0);
    assert.deepEqual(cards[0], {
      id: "0-community",
      word: "community",
      pos: "n",
      meaning: "cộng đồng",
      example: "Our community is friendly.",
    });
    assert.equal(cards[1].word, "volunteer");
    assert.equal(cards[1].pos, "v");
    assert.equal(cards[1].example, "I volunteer on Sundays.");
    assert.equal(cards[2].word, "happy");
    assert.equal(cards[2].pos, "adj");
  });

  it("parses lines without part of speech and without example", () => {
    const input = "apple: quả táo\nbanana – quả chuối";
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 2);
    assert.equal(plainLines.length, 0);
    assert.equal(cards[0].pos, "");
    assert.equal(cards[0].meaning, "quả táo");
    assert.equal(cards[0].example, "");
  });

  it("keeps non-matching lines as plainLines", () => {
    const input = `
      Đây là đoạn văn giới thiệu bài học.
      2 + 3 = 5
      book (n): quyển sách
    `;
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 1);
    assert.equal(plainLines.length, 2);
  });

  it("returns 0 cards for math section", () => {
    const input = "Tính nhẩm:\n1 + 1 = 2\n2 + 3 = 5\nEm hãy đếm số quả táo.";
    const { cards, plainLines } = parseVocabulary(input);
    assert.equal(cards.length, 0);
    assert.equal(plainLines.length, 4);
  });
});

describe("splitPracticeAnswerText", () => {
  it("splits Vietnamese ĐÁP ÁN (case-insensitive)", () => {
    const input = "Câu 1: 1 + 1 = ?\nđáp án:\nCâu 1: 2";
    const res = splitPracticeAnswerText(input);
    assert.equal(res.questionText, "Câu 1: 1 + 1 = ?");
    assert.equal(res.answerText, "Câu 1: 2");
  });

  it("splits English Answer key / Key", () => {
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
