/**
 * Centralized configuration for structural lesson parsing (vocabulary cards & answer keys).
 *
 * How to add a new language:
 * 1. Add the language's example markers to `VOCAB_CONFIG.exampleLabels` (e.g. 'Beispiel', '例').
 * 2. Add the language's answer-key labels to `ANSWER_CONFIG.labels` (e.g. 'LÖSUNG', '解答').
 * 3. Add any subject-to-TTS language mapping in `TTS_SUBJECT_LANGS` if needed.
 */

export const VOCAB_CONFIG = {
  // Minimum matched lines in a section/block to switch to card view
  minCardsForCardView: 3,
  // Maximum length of the meaning part (excluding example) to avoid matching long prose bullets
  maxMeaningLength: 120,
  // Separators between word (+ optional POS) and meaning
  separators: [":", "–", "-"],
  // Labels introducing an example sentence (case-insensitive)
  exampleLabels: ["Ví dụ", "VD", "e.g.", "Example"],
};

export const ANSWER_CONFIG = {
  // Labels introducing an answer key section/line (case-insensitive)
  labels: ["ĐÁP ÁN", "ANSWER KEY", "KEY"],
};

export const TTS_SUBJECT_LANGS = [
  { keywords: ["tiếng anh", "english"], lang: "en-US" },
];
