import { VOCAB_CONFIG } from "../config/lessonParsing.config.js";
import { parseVocabulary } from "./lessonParsing.js";

/**
 * Parse bulk pasted lines in format "front | back | example" (example optional).
 * Returns { cards, invalidLines }.
 */
export function parseBulkFlashcardLines(text) {
  if (!text || typeof text !== "string") {
    return { cards: [], invalidLines: [] };
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const cards = [];
  const invalidLines = [];
  const seen = new Set();

  for (const line of lines) {
    const parts = line.split("|").map((p) => p.trim());
    const front = parts[0] || "";
    const back = parts[1] || "";
    const example = parts.slice(2).join(" | ").trim();

    if (!front || !back) {
      invalidLines.push(line);
      continue;
    }

    const norm = front.toLowerCase();
    if (seen.has(norm)) {
      continue;
    }
    seen.add(norm);

    cards.push({
      front: front.slice(0, 500),
      back: back.slice(0, 500),
      example: example.slice(0, 300),
    });
  }

  return { cards, invalidLines };
}

/**
 * Extract flashcard candidates from parsed lesson sections using parseVocabulary.
 * Only sections with >= VOCAB_CONFIG.minCardsForCardView matched items are included.
 * Deduplicates by normalized front (lowercase, trimmed).
 */
export function extractFlashcardsFromLessonSections(parsedSections) {
  if (!Array.isArray(parsedSections) || !parsedSections.length) {
    return [];
  }

  const cards = [];
  const seen = new Set();

  for (const section of parsedSections) {
    let parsed = null;
    if (Array.isArray(section?.vocabCards)) {
      parsed = section.vocabCards;
    } else {
      const rawText =
        typeof section?.questionBody === "string"
          ? section.questionBody
          : typeof section?.rawContent === "string"
            ? section.rawContent
            : "";
      if (!rawText) continue;
      parsed = parseVocabulary(rawText).cards;
    }

    if (parsed.length < VOCAB_CONFIG.minCardsForCardView) {
      continue;
    }

    for (const item of parsed) {
      const front = item.pos ? `${item.word} (${item.pos})` : item.word;
      const norm = front.trim().toLowerCase();
      if (!norm || seen.has(norm)) continue;
      seen.add(norm);

      cards.push({
        front: front.trim().slice(0, 500),
        back: (item.meaning || "").trim().slice(0, 500),
        example: (item.example || "").trim().slice(0, 300),
      });
    }
  }

  return cards;
}
