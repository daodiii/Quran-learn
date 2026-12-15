// src/lib/flashcards-keys.ts
// Card keys are the finder's "lemma|POS" keys, with a few corpus pairs merged that are one word for a learner
// (owner-approved 2026-12-13). Shared by the build scripts and the browser, so both agree on every key.

export const MERGES: Record<string, string> = {
  'مَن|COND': 'مَن|REL',        // whoever / who
  'إِلَّا|EXP': 'إِلَّا|RES',   // except
  'يَوْم|T': 'يَوْم|N',         // day
  'بَعْد|T': 'بَعْد|N',         // after
  'عَلِيم|N': 'عَلِيم|ADJ',     // all-knowing
};
const MERGE_NFC = new Map(Object.entries(MERGES).map(([a, b]) => [a.normalize('NFC'), b.normalize('NFC')]));
export const mergedKey = (k: string) => MERGE_NFC.get(k.normalize('NFC')) ?? k;

/**
 * The card key for a word saved in the finder, or null when it is not a single word with a lemma: opening
 * phrases ("phrase|bismillah") and the finder's entries for attached endings ("|PRON", "|INL").
 */
export function cardKeyForFinder(k: string): string | null {
  if (k.startsWith('phrase|') || k.startsWith('|') || !k.includes('|')) return null;
  return mergedKey(k);
}
