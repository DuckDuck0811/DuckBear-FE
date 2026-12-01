const MAX_FRACTION_PART_LEN = 20;

/**
 * Parse plain text with optional `{numerator/denominator}` fraction tokens
 * and `\{` escapes into `[{ type: 'text', value } | { type: 'fraction', numerator, denominator }]`.
 * Never throws; invalid/nested/overlong `{...}` are kept as plain text.
 */
export function parseMathText(text) {
  if (typeof text !== "string" || text.length === 0) {
    return [];
  }

  const tokens = [];
  let buffer = "";
  let i = 0;

  const flushBuffer = () => {
    if (buffer.length > 0) {
      tokens.push({ type: "text", value: buffer });
      buffer = "";
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // Escaped brace: \{ -> literal {
    if (ch === "\\" && i + 1 < text.length && text[i + 1] === "{") {
      buffer += "{";
      i += 2;
      continue;
    }

    if (ch === "{") {
      const closeIdx = text.indexOf("}", i + 1);
      if (closeIdx !== -1) {
        const inner = text.slice(i + 1, closeIdx);
        // Must not contain nested '{'
        if (!inner.includes("{")) {
          const slashIdx = inner.indexOf("/");
          // Must have exactly one '/'
          if (slashIdx !== -1 && inner.indexOf("/", slashIdx + 1) === -1) {
            const numerator = inner.slice(0, slashIdx).trim();
            const denominator = inner.slice(slashIdx + 1).trim();
            if (
              numerator.length > 0 &&
              denominator.length > 0 &&
              numerator.length <= MAX_FRACTION_PART_LEN &&
              denominator.length <= MAX_FRACTION_PART_LEN
            ) {
              flushBuffer();
              tokens.push({ type: "fraction", numerator, denominator });
              i = closeIdx + 1;
              continue;
            }
          }
        }
      }
    }

    buffer += ch;
    i += 1;
  }

  flushBuffer();
  return tokens;
}

/**
 * Convert `{a/b}` fraction tokens into spoken text for TTS.
 */
export function mathTextToSpeech(text, fractionWord = "phần") {
  const tokens = parseMathText(text);
  if (!tokens.length) return "";
  return tokens
    .map((t) =>
      t.type === "fraction"
        ? `${t.numerator} ${fractionWord} ${t.denominator}`
        : t.value,
    )
    .join("");
}
