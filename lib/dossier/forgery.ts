/** Too common to prove anything. */
const COMMON = new Set(
  "a an and are as at be but by for from i in is it its me my of on or so that the their them they this to was we were who with you".split(
    " ",
  ),
);

const plain = (word: string) => word.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Near enough to spot copying, copied and copies as the same word. */
const stem = (word: string) =>
  plain(word)
    .replace(/(ing|ied|ies|ed|es|s)$/, "")
    .replace(/y$/, "");

type Word = { text: string; copied: boolean };
type Report = { words: Word[]; score: number; counted: number };

/**
 * A real lexical check, if a small one: which of these words were in the
 * original, and what share of the ones that matter is that?
 */
const check = (original: string, attempt: string): Report => {
  const source = new Set(
    original
      .split(/\s+/)
      .filter((word) => !COMMON.has(plain(word)))
      .map(stem),
  );
  const texts = attempt.split(/\s+/).filter(Boolean);
  let counted = 0;
  let copied = 0;
  const words = texts.map((text) => {
    if (!plain(text) || COMMON.has(plain(text))) return { text, copied: false };
    counted++;
    const match = source.has(stem(text));
    if (match) copied++;
    return { text, copied: match };
  });
  return { words, counted, score: counted ? copied / counted : 0 };
};

export type { Report };
export { check };
