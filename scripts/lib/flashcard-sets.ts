// scripts/lib/flashcard-sets.ts
// Flashcard sets: the Quran's words counted by lemma, most common first, cut into numbered sets of 20.
// A word of the Quran (surah:ayah:word) counts once, under its LAST stem that has a lemma: mimmā (min + mā)
// and innamā (inna + mā) count under mā. This is the rule behind the coverage numbers in the spec. Pronouns have no
// lemma in the corpus, so a pronoun stem counts under its person, gender and number ("PRON:3MS|PRON").
// Keys are "lemma|POS", built exactly as the finder builds them (analysisFieldsForStem), so a word saved in
// the finder's "My words" has the same key as its card.
// Two corpus keys that are one word for a learner are merged (MERGES).
// Shipped sets are frozen: extendSets() only appends, and throws if an existing set would change.

import type { WordOccurrence } from './group-words.ts';
import { analysisFieldsForStem } from './word-index.ts';

export interface Ranked { k: string; count: number; first: number }
export interface SetWord { k: string; count: number }
export interface FlashSet { n: number; share: number; words: SetWord[] }
export interface SetsFile { source: string; total: number; setSize: number; sets: FlashSet[] }

const NO_GLOSSES = new Map<string, string>();
const PGN = /^\d[MF]?[SDP]$/;

// The stem a word is counted under: its last stem that has a lemma.
export const lemmaStem = (w: WordOccurrence) => [...w.stems].reverse().find(s => s.lemmaBw);

// One word for a learner, split in two by the corpus's part-of-speech tags. The second key counts as the first.
// Approved by the owner 2026-12-13, before any set shipped. Keys are NFC; compare with .normalize('NFC').
export const MERGES: Record<string, string> = {
  'مَن|COND': 'مَن|REL',        // whoever / who
  'إِلَّا|EXP': 'إِلَّا|RES',   // except
  'يَوْم|T': 'يَوْم|N',         // day
  'بَعْد|T': 'بَعْد|N',         // after
  'عَلِيم|N': 'عَلِيم|ADJ',     // all-knowing
};
const MERGE_NFC = new Map(Object.entries(MERGES).map(([a, b]) => [a.normalize('NFC'), b.normalize('NFC')]));
export const mergedKey = (k: string) => MERGE_NFC.get(k.normalize('NFC')) ?? k;

// The card key a word counts under, after merges. Use wordKey for the corpus key itself.
export function cardKey(w: WordOccurrence): string | null {
  const k = wordKey(w);
  return k && mergedKey(k);
}

export function wordKey(w: WordOccurrence): string | null {
  const s = lemmaStem(w);
  if (s) {
    const a = analysisFieldsForStem(s, NO_GLOSSES);
    return `${a.lemma}|${a.pos}`;
  }
  for (const s of w.stems) {
    if (s.pos !== 'PRON') continue;
    const pgn = s.featureTokens.find(t => PGN.test(t));
    if (pgn) return `PRON:${pgn}|PRON`;
  }
  return null;
}

// Most common first; ties by first appearance (corpus order is surah, ayah, word).
export function rankWords(words: WordOccurrence[]): Ranked[] {
  const by = new Map<string, Ranked>();
  words.forEach((w, i) => {
    const k = cardKey(w);
    if (!k) return;
    const r = by.get(k);
    if (r) r.count++; else by.set(k, { k, count: 1, first: i });
  });
  return [...by.values()].sort((a, b) => b.count - a.count || a.first - b.first);
}

export function makeSets(ranked: Ranked[], total: number, sets: number, size = 20): SetsFile {
  const out: FlashSet[] = [];
  for (let i = 0; i < sets; i++) {
    const words = ranked.slice(i * size, (i + 1) * size).map(({ k, count }) => ({ k, count }));
    if (words.length < size) break;
    const sum = words.reduce((n, w) => n + w.count, 0);
    out.push({ n: i + 1, share: Math.round(1000 * sum / total) / 10, words });
  }
  return { source: 'Quranic Arabic Corpus v0.4 (Kais Dukes, GPL), corpus.quran.com', total, setSize: size, sets: out };
}

// Keep every existing set exactly; take only the new sets from `fresh`.
export function extendSets(existing: SetsFile, fresh: SetsFile): SetsFile {
  existing.sets.forEach((s, i) => {
    const f = fresh.sets[i];
    const same = f && f.words.length === s.words.length && f.words.every((w, j) => w.k === s.words[j].k);
    if (!same) throw new Error(`Set ${s.n} would change. Shipped sets are frozen; fix the counting instead.`);
  });
  return { ...existing, sets: [...existing.sets, ...fresh.sets.slice(existing.sets.length)] };
}
