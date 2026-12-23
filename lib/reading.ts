import type { CareerEntry, IdeaId } from "@/types";

type Segment = { text: string; idea?: IdeaId; redacted?: boolean };
type Piece = { text: string; term?: string };
type Echo = { term: string; count: number; entries: number };

const STOPWORDS = new Set(
  "a an and are as at be became but by can could each for from i in into is it its me more my not of on one only or out say so than that the then there these this to use used using very was we went were which with i'm december".split(
    " ",
  ),
);

/** Splits marked-up career text into plain, idea and redacted segments. */
const parseSegments = (text: string): Segment[] =>
  text
    .split(/(\{[a-z]+\|[^}]+\})/)
    .filter(Boolean)
    .map((part) => {
      const [, tag, phrase] = part.match(/^\{([a-z]+)\|([^}]+)\}$/) ?? [];
      if (!tag) return { text: part };
      return tag === "redacted"
        ? { text: phrase, redacted: true }
        : { text: phrase, idea: tag as IdeaId };
    });

/** Splits text into words and the gaps between them; words carry a term. */
const tokenise = (text: string): Piece[] =>
  text
    .split(/([\p{L}\p{N}]+(?:['’/-][\p{L}\p{N}]+)*)/u)
    .filter(Boolean)
    .map((piece) => {
      const term = piece.toLowerCase();
      return /^[\p{L}]/u.test(piece) && !STOPWORDS.has(term)
        ? { text: piece, term }
        : { text: piece };
    });

/** The words that appear in more than one entry, most repeated first. */
const findEchoes = (entries: readonly CareerEntry[]): Echo[] => {
  const seen = new Map<string, { count: number; ids: Set<string> }>();
  for (const entry of entries)
    for (const segment of entry.text.flatMap(parseSegments)) {
      if (segment.redacted) continue;
      for (const { term } of tokenise(segment.text)) {
        if (!term) continue;
        const hit = seen.get(term) ?? { count: 0, ids: new Set() };
        hit.count++;
        hit.ids.add(entry.id);
        seen.set(term, hit);
      }
    }
  return [...seen]
    .filter(([, { ids }]) => ids.size > 1)
    .map(([term, { count, ids }]) => ({ term, count, entries: ids.size }))
    .sort(
      (a, b) =>
        b.entries - a.entries ||
        b.count - a.count ||
        a.term.localeCompare(b.term),
    );
};

/** The career text with its mark-up removed and redactions left out. */
const plainText = (entries: readonly CareerEntry[]): string =>
  entries
    .flatMap((entry) => entry.text)
    .flatMap(parseSegments)
    .map((segment) => (segment.redacted ? "█████" : segment.text))
    .join("");

export { findEchoes, parseSegments, plainText, tokenise };
