/**
 * Insert text at the current selection/cursor of an HTMLInputElement/HTMLTextAreaElement,
 * returning { nextValue, nextCursor }.
 */
export function computeCursorInsertion(el, currentValue, insertText, cursorOffset) {
  const value = typeof currentValue === "string" ? currentValue : "";
  const start =
    el && typeof el.selectionStart === "number" ? el.selectionStart : value.length;
  const end =
    el && typeof el.selectionEnd === "number" ? el.selectionEnd : start;

  const nextValue = value.slice(0, start) + insertText + value.slice(end);
  const offset =
    typeof cursorOffset === "number" ? cursorOffset : insertText.length;
  const nextCursor = start + offset;

  return { nextValue, nextCursor };
}
