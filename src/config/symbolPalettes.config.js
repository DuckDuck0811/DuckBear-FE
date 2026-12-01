/**
 * Centralized subject-specific symbol palettes for Flashcard input.
 *
 * How to add a new subject, group, or symbol:
 * 1. Add a palette entry in `SYMBOL_PALETTES_BY_SUBJECT` keyed by normalized subject name
 *    (lowercase, trimmed — e.g. "toán", "vật lí", "hóa học", "tiếng anh", "sinh học").
 * 2. Each palette is an array of groups: `{ groupKey: string, symbols: SymbolItem[] }`.
 *    - `groupKey` is an i18n key under `flashcards.symbols.*`.
 *    - `SymbolItem` can be `{ char: string, labelKey?: string }` or
 *      `{ type: 'template', template: string, cursorOffset: number, labelKey: string, display: string }`
 *      for structured templates like `{tử/mẫu}` or `1{1/2}`.
 * 3. Subject matching uses `normalizeSubject()` from `subjects.config.js` (case-insensitive, trimmed).
 */
import { normalizeSubject } from "./subjects.config.js";

const MATH_PALETTE = [
  {
    groupKey: "flashcards.symbols.groups.fractions",
    symbols: [
      {
        type: "template",
        template: "{/}",
        cursorOffset: 1,
        display: "a/b",
        labelKey: "flashcards.symbols.fractionTemplate",
      },
      {
        type: "template",
        template: "1{1/2}",
        cursorOffset: 0,
        display: "1½",
        labelKey: "flashcards.symbols.mixedNumberTemplate",
      },
      { char: "½" },
      { char: "⅓" },
      { char: "⅔" },
      { char: "¼" },
      { char: "¾" },
      { char: "⅕" },
      { char: "⅛" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.operators",
    symbols: [
      { char: "×" },
      { char: "÷" },
      { char: "±" },
      { char: "−" },
      { char: "·" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.comparisons",
    symbols: [
      { char: "≤" },
      { char: "≥" },
      { char: "≠" },
      { char: "≈" },
      { char: "<" },
      { char: ">" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.powersRoots",
    symbols: [
      { char: "²" },
      { char: "³" },
      { char: "ⁿ" },
      { char: "√" },
      { char: "π" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.geometry",
    symbols: [
      { char: "°" },
      { char: "∠" },
      { char: "△" },
      { char: "⟂" },
      { char: "∥" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.sets",
    symbols: [
      { char: "∈" },
      { char: "∉" },
      { char: "∪" },
      { char: "∩" },
      { char: "∞" },
      { char: "∑" },
    ],
  },
];

const PHYSICS_CHEMISTRY_PALETTE = [
  {
    groupKey: "flashcards.symbols.groups.subscripts",
    symbols: [
      { char: "₀" },
      { char: "₁" },
      { char: "₂" },
      { char: "₃" },
      { char: "₄" },
      { char: "₅" },
      { char: "₆" },
      { char: "₇" },
      { char: "₈" },
      { char: "₉" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.superscripts",
    symbols: [
      { char: "⁰" },
      { char: "¹" },
      { char: "²" },
      { char: "³" },
      { char: "⁴" },
      { char: "⁵" },
      { char: "⁶" },
      { char: "⁷" },
      { char: "⁸" },
      { char: "⁹" },
      { char: "⁺" },
      { char: "⁻" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.reactions",
    symbols: [
      { char: "→" },
      { char: "⇌" },
      { char: "↑" },
      { char: "↓" },
    ],
  },
  {
    groupKey: "flashcards.symbols.groups.scienceSymbols",
    symbols: [
      { char: "Δ" },
      { char: "Ω" },
      { char: "μ" },
      { char: "λ" },
    ],
  },
];

const ENGLISH_PALETTE = [
  {
    groupKey: "flashcards.symbols.groups.phonetics",
    symbols: [
      { char: "ɪ" },
      { char: "ə" },
      { char: "ʌ" },
      { char: "ʊ" },
      { char: "æ" },
      { char: "ɒ" },
      { char: "ɔ" },
      { char: "ʃ" },
      { char: "ʒ" },
      { char: "θ" },
      { char: "ð" },
      { char: "ŋ" },
      { char: "ˈ" },
      { char: "ˌ" },
      { char: "ː" },
    ],
  },
];

export const SYMBOL_PALETTES_BY_SUBJECT = {
  toán: MATH_PALETTE,
  math: MATH_PALETTE,
  "vật lí": PHYSICS_CHEMISTRY_PALETTE,
  "vật lý": PHYSICS_CHEMISTRY_PALETTE,
  physics: PHYSICS_CHEMISTRY_PALETTE,
  "hóa học": PHYSICS_CHEMISTRY_PALETTE,
  chemistry: PHYSICS_CHEMISTRY_PALETTE,
  "tiếng anh": ENGLISH_PALETTE,
  english: ENGLISH_PALETTE,
};

/**
 * Return symbol palette groups for a given subject, or [] if none configured.
 */
export function getSymbolPaletteForSubject(subject) {
  const key = normalizeSubject(subject);
  if (!key) return [];
  return SYMBOL_PALETTES_BY_SUBJECT[key] ?? [];
}
