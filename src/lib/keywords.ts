/**
 * Keyword markup for value-proposition copy (Paper & Ink "Highlighter").
 *
 * Copy strings in content.ts stay plain text with two light markers:
 *   [[words]]  → a highlighter band that brushes in as the line scrolls by
 *   ~~words~~  → "the old way", struck through as it scrolls by
 *
 * Keeping the markers in the copy (instead of splitting every sentence into
 * pre/mark/post fields) means the Chinese and English versions can each mark
 * their own keywords, wherever those fall in the sentence.
 */
export type KeywordPart = { kind: "text" | "mark" | "strike"; text: string };

const TOKEN = /\[\[(.+?)\]\]|~~(.+?)~~/g;

/** Split a marked-up string into plain, marked and struck parts, in order. */
export function parseKeywords(source: string): KeywordPart[] {
  const parts: KeywordPart[] = [];
  let last = 0;
  for (const match of source.matchAll(TOKEN)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ kind: "text", text: source.slice(last, start) });
    if (match[1] !== undefined) parts.push({ kind: "mark", text: match[1] });
    else parts.push({ kind: "strike", text: match[2] });
    last = start + match[0].length;
  }
  if (last < source.length) parts.push({ kind: "text", text: source.slice(last) });
  return parts;
}

/** The same string with the markers removed: for alt text, meta and JSON-LD. */
export function plainKeywords(source: string): string {
  return parseKeywords(source).map((part) => part.text).join("");
}
