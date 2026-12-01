import test from "node:test";
import assert from "node:assert/strict";
import {
  buildBookSubjectOptions,
  buildDeckSubjectFilterOptions,
  buildFlashcardSubjectOptions,
} from "./subjects.config.js";

const translate = (key) => key;

test("book subject choices preserve grade workbook values and existing DB options", () => {
  const options = buildBookSubjectOptions(
    ["Toán", "Ngữ văn", "Địa lí", "Lịch sử", "Tiếng Anh"],
    [" Toán ", "Sinh học", null],
    translate,
  );

  assert.equal(options.some((option) => option.value === "Ngữ văn"), true);
  assert.equal(options.some((option) => option.value === "Ngữ Văn"), false);
  assert.equal(options.some((option) => option.value === "Sinh học"), true);
  assert.equal(options.some((option) => option.value === " Toán "), false);
  assert.equal(options.find((option) => option.value === "Ngữ văn").title, "booksPage.subjects.literature");
});

test("flashcard choices normalize and deduplicate DB subjects and include no subject", () => {
  const options = buildFlashcardSubjectOptions(
    ["Toán", "Tiếng Anh", "Mĩ thuật"],
    ["  tIẾNG aNH ", "Mỹ thuật", "Mỹ thuật"],
    translate,
    "No subject",
  );
  const englishOptions = options.filter(
    (option) => option.value.toLowerCase() === "tiếng anh",
  );

  assert.deepEqual(options[0], { title: "No subject", value: "" });
  assert.equal(englishOptions.length, 1);
  assert.equal(englishOptions[0].value, "Tiếng Anh");
  assert.equal(options.some((option) => option.value === "Mỹ thuật"), true);
});

test("subject filter choices only include subjects used by the student's decks", () => {
  const options = buildDeckSubjectFilterOptions(
    [
      { subject: "Toán" },
      { subject: " toán " },
      { subject: null },
      { subject: "Sinh học" },
    ],
    translate,
  );

  assert.deepEqual(
    options.map((option) => option.value).sort(),
    ["Sinh học", "Toán"].sort(),
  );
});
