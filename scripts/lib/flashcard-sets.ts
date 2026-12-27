// scripts/lib/flashcard-sets.ts
// Flashcard sets: the Quran's words counted by lemma, most common first, cut into numbered sets of 20.
// A word of the Quran (surah:ayah:word) counts once, under its LAST stem that has a lemma: mimmā (min + mā)
// and innamā (inna + mā) count under mā. This is the rule behind the coverage numbers in the spec. Pronouns have no
// lemma in the corpus, so a pronoun stem counts under its person, gender and number ("PRON:3MS|PRON").
// Keys are "lemma|POS", built exactly as the finder builds them (analysisFieldsForStem), so a word saved in
// the finder's "My words" has the same key as its card.
// Corpus keys that are one word for a learner are merged (MERGES); KEPT_APART lists the look-alikes that are not.
// Shipped sets are frozen: extendSets() only appends, and throws if a shipped set's words or order would change.
// Their counts may be refreshed, since a merge adds uses to a shipped word.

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
import { MERGES, mergedKey } from '../../src/lib/flashcards-keys.ts';
export { MERGES, mergedKey };

// Sets 1 to SHIPPED are live. Their words and order never change.
export const SHIPPED = 50;

// Entries that share a spelling with another card but mean something else, so they stay separate cards (owner, 2026-12-26).
export const KEPT_APART = [
  'مَا|REL', 'مَا|NEG', 'مَا|PREV', 'مَا|INTG', 'مَا|SUB', 'مَا|SUP', 'لَا|NEG', 'لَا|PRO', 'إِن|COND', 'إِن|NEG', 'إِن|CERT',
  'لَوْلَآ|EXH', 'لَوْلَآ|COND', 'إِذَا|T', 'إِذَا|SUR',
  'ذَا|DEM', 'حَوْل|N', 'حَوْل|T', 'بَرّ|N', 'بَرّ|ADJ', 'حِسَاب|N', 'حِسَاب|ADJ',
  'صَٰلِح|N', 'صَٰلِح2|PN',   // good; the prophet Ṣāliḥ
  'عَاد|N', 'عَاد2|PN',       // one who goes too far; the people of ʿĀd
];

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

// Shipped words first, in their shipped order, then every other word by count.
export function shippedFirst(ranked: Ranked[], shipped: string[]): Ranked[] {
  const by = new Map(ranked.map(w => [w.k, w]));
  const live = new Set(shipped);
  return [...shipped.map(k => {
    const w = by.get(k);
    if (!w) throw new Error(`${k} is in a shipped set but is no longer counted. Fix the merge.`);
    return w;
  }), ...ranked.filter(w => !live.has(w.k))];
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

// Check that `fresh` keeps the words and order of the first `shipped` sets, then use its counts and new sets.
export function extendSets(existing: SetsFile, fresh: SetsFile, shipped = existing.sets.length): SetsFile {
  existing.sets.slice(0, shipped).forEach((s, i) => {
    const f = fresh.sets[i];
    const same = f && f.words.length === s.words.length && f.words.every((w, j) => w.k === s.words[j].k);
    if (!same) throw new Error(`Set ${s.n} would change. Shipped sets are frozen; fix the counting instead.`);
  });
  return fresh;
}
