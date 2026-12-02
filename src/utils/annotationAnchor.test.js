import test from "node:test";
import assert from "node:assert/strict";
import {
  anchorAnnotation,
  buildAnnotationFromSelection,
  splitTextByAnnotations,
} from "./annotationAnchor.js";

test("anchorAnnotation matches exact quote and disambiguates repeated quotes with prefix/suffix", () => {
  const text = "Một con mèo và một con mèo khác.";
  const ann = {
    quote: "con mèo",
    prefix: "và một ",
    suffix: " khác.",
    startOffset: 0,
  };
  const pos = anchorAnnotation(text, ann);
  assert.deepEqual(pos, { start: 19, end: 26 });
});

test("anchorAnnotation returns null when quote is missing (orphaned)", () => {
  assert.equal(
    anchorAnnotation("Nội dung đã sửa", { quote: "không tồn tại" }),
    null,
  );
  assert.equal(anchorAnnotation("", { quote: "abc" }), null);
});

test("splitTextByAnnotations handles overlapping ranges by preferring later annotation", () => {
  const a1 = { id: 1, color: "YELLOW" };
  const a2 = { id: 2, color: "PINK" };
  const segments = splitTextByAnnotations("abcdef", [
    { start: 1, end: 5, annotation: a1 },
    { start: 3, end: 6, annotation: a2 },
  ]);
  assert.deepEqual(segments, [
    { text: "a", annotation: null },
    { text: "bc", annotation: a1 },
    { text: "def", annotation: a2 },
  ]);
});

test("buildAnnotationFromSelection extracts quote, 40-char prefix/suffix, and works with multi-byte chars", () => {
  const text = "Tính giá trị ½ √π trong biểu thức này";
  const built = buildAnnotationFromSelection(text, 13, 17);
  assert.equal(built.quote, "½ √π");
  assert.equal(built.prefix, "Tính giá trị ");
  assert.equal(built.suffix, " trong biểu thức này");
  assert.equal(built.startOffset, 13);
});
