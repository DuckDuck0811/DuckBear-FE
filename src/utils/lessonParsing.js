/**
 * Pure helpers for parsing lesson vocabulary, practice answer keys, and TTS voice selection.
 */

const VOCAB_LINE_RE =
  /^(?:[-*•▪–]\s+)?([A-Za-zÀ-ỹ0-9'’\-\s]{1,60}?)(?:\s*\(([^)]{1,20})\))?\s*(?::|–|-)\s*(.+)$/;

const EXAMPLE_SPLIT_RE = /\s*(?:\.\s*)?(?:Ví dụ|VD|e\.g\.|Example)\s*[:：]\s*/i;

/**
 * Parse a text block into vocabulary card items + remaining plain lines.
 * Only lines matching "word (pos): meaning. Ví dụ: example" (with variations) become cards.
 */
export function parseVocabulary(text) {
  if (!text || typeof text !== "string") {
    return { cards: [], plainLines: [] };
  }

  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const cards = [];
  const plainLines = [];

  for (const line of lines) {
    const match = line.match(VOCAB_LINE_RE);
    if (!match) {
      plainLines.push(line);
      continue;
    }

    const word = match[1].trim();
    const pos = match[2] ? match[2].trim() : "";
    const rest = match[3].trim();

    if (!word || !rest) {
      plainLines.push(line);
      continue;
    }

    const exMatch = rest.match(EXAMPLE_SPLIT_RE);
    let meaning = rest;
    let example = "";
    if (exMatch) {
      const idx = exMatch.index;
      meaning = rest.slice(0, idx).replace(/\.\s*$/, "").trim();
      example = rest.slice(idx + exMatch[0].length).trim();
    }

    if (!meaning) {
      plainLines.push(line);
      continue;
    }

    cards.push({
      id: `${cards.length}-${word}`,
      word,
      pos,
      meaning,
      example,
    });
  }

  return { cards, plainLines };
}

const ANSWER_HEADER_RE = /^(?:ĐÁP ÁN|ANSWER\s*KEY|KEY)\s*(?::|：)?\s*(.*)$/i;

/**
 * Split practice section raw text into questionPart and answerPart.
 * Returns { questionText, answerText } where answerText is null if no answer header is found.
 */
export function splitPracticeAnswerText(text) {
  if (!text || typeof text !== "string") {
    return { questionText: text || "", answerText: null };
  }

  const lines = text.split(/\r?\n/);
  const splitIdx = lines.findIndex((line) => ANSWER_HEADER_RE.test(line.trim()));

  if (splitIdx === -1) {
    return { questionText: text, answerText: null };
  }

  const questionText = lines.slice(0, splitIdx).join("\n").trim();
  const firstAnswerLine = lines[splitIdx].trim().match(ANSWER_HEADER_RE);
  const inlineRest = firstAnswerLine?.[1]?.trim() || "";
  const remainingLines = lines.slice(splitIdx + 1);
  const answerLines = inlineRest ? [inlineRest, ...remainingLines] : remainingLines;
  const answerText = answerLines.join("\n").trim();

  if (!answerText) {
    return { questionText: text, answerText: null };
  }

  return { questionText, answerText };
}

/**
 * Determine TTS language code from book subject.
 */
export function getTtsLangForSubject(subject) {
  const s = (subject || "").toLowerCase();
  if (s.includes("tiếng anh") || s.includes("english")) {
    return "en-US";
  }
  return "vi-VN";
}

/**
 * Pick a matching SpeechSynthesisVoice for the target lang, or null if none available.
 */
export function findTtsVoice(voices, lang) {
  if (!Array.isArray(voices) || voices.length === 0) return null;
  if (lang.startsWith("en")) {
    return voices.find((v) => v.lang?.toLowerCase().startsWith("en")) || null;
  }
  return (
    voices.find((v) => v.lang?.includes("vi") || v.lang?.includes("VN")) || null
  );
}
