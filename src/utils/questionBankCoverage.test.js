import test from "node:test";
import assert from "node:assert/strict";
import { filterQuestionBankUnits } from "./questionBankCoverage.js";

const units = [
  {
    id: 1,
    lessons: [
      { id: 11, _count: { questions: 2 } },
      { id: 12, _count: { questions: 0 } },
    ],
  },
  { id: 2, lessons: [{ id: 21, _count: { questions: 0 } }] },
];

test("keeps all lessons in the default view", () => {
  const filtered = filterQuestionBankUnits(units);

  assert.deepEqual(
    filtered.map((unit) => unit.visibleLessons.map(({ lesson }) => lesson.id)),
    [
      [11, 12],
      [21],
    ],
  );
});

test("filters lessons with questions while preserving their original number", () => {
  const filtered = filterQuestionBankUnits(units, "FILLED");

  assert.deepEqual(
    filtered.map((unit) => [
      unit.id,
      unit.visibleLessons.map(({ lesson, index }) => [lesson.id, index]),
    ]),
    [[1, [[11, 0]]]],
  );
});

test("shows all empty lessons and omits chapters with no matches", () => {
  const filtered = filterQuestionBankUnits(units, "EMPTY");

  assert.deepEqual(
    filtered.map((unit) => [
      unit.id,
      unit.visibleLessons.map(({ lesson, index }) => [lesson.id, index]),
    ]),
    [
      [1, [[12, 1]]],
      [2, [[21, 0]]],
    ],
  );
});
