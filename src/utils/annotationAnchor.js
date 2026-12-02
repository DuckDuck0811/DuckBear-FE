/**
 * Pure helpers for content-based annotation anchoring and text splitting.
 */

export function anchorAnnotation(blockText, annotation) {
  if (typeof blockText !== "string" || !blockText.length) return null;
  const quote = annotation?.quote;
  if (typeof quote !== "string" || !quote.length) return null;

  const matches = [];
  let idx = blockText.indexOf(quote);
  while (idx !== -1) {
    matches.push(idx);
    idx = blockText.indexOf(quote, idx + 1);
  }

  if (!matches.length) return null;

  const prefix = annotation?.prefix || "";
  const suffix = annotation?.suffix || "";

  if (prefix || suffix) {
    for (const pos of matches) {
      const actualPrefix = blockText.slice(Math.max(0, pos - prefix.length), pos);
      const actualSuffix = blockText.slice(
        pos + quote.length,
        pos + quote.length + suffix.length,
      );
      const prefixOk = !prefix || actualPrefix === prefix;
      const suffixOk = !suffix || actualSuffix === suffix;
      if (prefixOk && suffixOk) {
        return { start: pos, end: pos + quote.length };
      }
    }
  }

  if (typeof annotation?.startOffset === "number") {
    let best = matches[0];
    let bestDist = Math.abs(best - annotation.startOffset);
    for (const pos of matches) {
      const dist = Math.abs(pos - annotation.startOffset);
      if (dist < bestDist) {
        best = pos;
        bestDist = dist;
      }
    }
    return { start: best, end: best + quote.length };
  }

  return { start: matches[0], end: matches[0] + quote.length };
}

/**
 * Split plain text into non-overlapping segments for anchored annotations.
 * When ranges overlap, later items in `ranges` (or higher id/updatedAt) take priority.
 */
export function splitTextByAnnotations(text, ranges) {
  if (typeof text !== "string" || !text.length) return [];
  if (!Array.isArray(ranges) || !ranges.length) {
    return [{ text, annotation: null }];
  }

  const len = text.length;
  const owner = new Array(len).fill(null);

  for (const r of ranges) {
    if (!r || typeof r.start !== "number" || typeof r.end !== "number") continue;
    const s = Math.max(0, Math.min(len, r.start));
    const e = Math.max(s, Math.min(len, r.end));
    for (let i = s; i < e; i += 1) {
      owner[i] = r.annotation;
    }
  }

  const segments = [];
  let segStart = 0;
  let curAnn = owner[0];

  for (let i = 1; i <= len; i += 1) {
    if (i === len || owner[i] !== curAnn) {
      segments.push({
        text: text.slice(segStart, i),
        annotation: curAnn,
      });
      segStart = i;
      curAnn = owner[i];
    }
  }

  return segments;
}

export function buildAnnotationFromSelection(blockText, startOffset, endOffset) {
  if (typeof blockText !== "string") return null;
  const start = Math.max(0, Math.min(startOffset, endOffset));
  const end = Math.min(blockText.length, Math.max(startOffset, endOffset));
  const quote = blockText.slice(start, end);
  if (!quote.trim()) return null;

  return {
    quote,
    prefix: blockText.slice(Math.max(0, start - 40), start),
    suffix: blockText.slice(end, Math.min(blockText.length, end + 40)),
    startOffset: start,
  };
}
