// scripts/lib/flashcard-cards.ts
// Card data for each flashcard set: the face, transliteration, meaning, root, count, the lessons that teach the
// word, and one short ayah with the word marked. Everything comes from data the site already has:
//   - the corpus file (ayah text, Tanzil Uthmani split into words; which word is which lemma)
//   - public/data/word-lookup.json (written forms, transliteration, root, glosses)
//   - public/data/finder-layer.json (the finder's plain meaning; `check` = not yet confirmed by a reader)
//   - src/data/vocab/lessons.json (the words each lesson teaches)
// Nothing here invents Arabic or meanings.

import type { WordOccurrence } from './group-words.ts';
import { bwToArabicSurface } from './bw-surface.ts';
import { bwToTranslit } from './buckwalter.ts';
import { normalizeArabic } from '../../src/lib/arabic-normalize.ts';
import { cardKey, mergedKey, lemmaStem, type SetsFile } from './flashcard-sets.ts';

export interface CardAyah { ref: string; at: number; from: number; to: number; len: number; words: string[] }
export interface Card {
  k: string; ar: string; tr: string; gloss: string; more: string | null; kind: string | null;
  check: boolean; root: string | null; count: number; lessons: string[]; ayah: CardAyah;
  twin: boolean;   // another card has the same Arabic face (mā, lā): the review shows the ayah line on the front
}
export type Overrides = Record<string, { ar?: string; tr?: string; gloss?: string }>;
type Packed = [string, string, string | null, string, string, number, string, string[], string[], string | null, number, string[]];
interface LayerEntry { easy: string; kind: string; check: boolean }
type Lessons = Record<string, { arabic: string }[]>;

const MAX_WORDS = 12;

const textCache = new WeakMap<WordOccurrence[], Map<string, string[]>>();
export function ayahText(words: WordOccurrence[], ref: string): string[] {
  let m = textCache.get(words);
  if (!m) {
    m = new Map();
    for (const w of words) {
      const list = m.get(w.location) ?? [];
      list.push(bwToArabicSurface(w.surfaceBw));
      m.set(w.location, list);
    }
    textCache.set(words, m);
  }
  return m.get(ref) ?? [];
}

const refOrder = (r: string) => r.split(':').map(Number).reduce((a, n) => a * 1000 + n, 0);

// occ: [ayah ref, 0-based word index]. Shortest ayah wins, then the first in the Quran.
export function pickAyah(occ: [string, number][], lens: Map<string, number>): Omit<CardAyah, 'words'> {
  const [ref, at] = [...occ].sort((x, y) =>
    (lens.get(x[0])! - lens.get(y[0])!) || (refOrder(x[0]) - refOrder(y[0])) || (x[1] - y[1]))[0];
  const len = lens.get(ref)!;
  if (len <= MAX_WORDS) return { ref, at, from: 0, to: len, len };
  const from = Math.max(0, Math.min(at - 5, len - MAX_WORDS));
  return { ref, at, from, to: from + MAX_WORDS, len };
}

// "from, of, out of: shows where something comes from" → "from, of, out of"
export function shortGloss(easy: string): string {
  const i = easy.indexOf(': ');
  return (i < 0 ? easy : easy.slice(0, i)).trim();
}

function matches(a: Packed, k: string): boolean {
  if (!k.startsWith('PRON:')) return mergedKey(`${a[3]}|${a[4]}`) === k;
  const pgn = k.slice(5, k.indexOf('|'));
  return a[4] === 'PRON' && a[3] === '' && a[6].split('|').includes(pgn);
}

export function buildCards(
  sets: SetsFile, words: WordOccurrence[],
  lookup: Record<string, Packed[]>, layer: Record<string, LayerEntry>, lessons: Lessons, overrides: Overrides = {},
): Card[][] {
  const wanted = new Set(sets.sets.flatMap(s => s.words.map(w => w.k)));
  const occ = new Map<string, [string, number][]>();
  const lemmaBw = new Map<string, string>();
  const lens = new Map<string, number>();
  for (const w of words) {
    lens.set(w.location, (lens.get(w.location) ?? 0) + 1);
    const k = cardKey(w);
    if (k && wanted.has(k)) {
      const list = occ.get(k) ?? [];
      list.push([w.location, Number(w.key.split(':')[2]) - 1]);
      occ.set(k, list);
      if (!lemmaBw.has(k)) lemmaBw.set(k, lemmaStem(w)?.lemmaBw ?? '');
    }
  }
  const surface = new Map(words.map(w => [w.key, bwToArabicSurface(w.surfaceBw)]));
  const analyses = Object.entries(lookup).flatMap(([norm, list]) => list.map(a => ({ norm, a })));

  const out: Card[][] = sets.sets.map(s => s.words.map(({ k, count }) => {
    const mine = analyses.filter(x => matches(x.a, k));
    // Face. Pronouns: the most common standalone form. Verbs: the "he did" form (past, 3rd person, active) as the
    // Quran writes it, else the dictionary form. Others: a real Quran form with the same letters as the dictionary
    // form (not a plural), the subject (-u) form when there is one. Never with wa-/bi- or endings attached, and never
    // with a first letter doubled by the word before (رَّحِيمٌ after al-). "the" (al-) may stay.
    const doubled = (s: string) => /^.[\u064B-\u0650\u0652]*\u0651/.test(s);
    const onlyArticle = (pre: string[]) => pre.every(p => p.endsWith('|Al+'));
    const bare = mine.filter(x => !x.a[8].length && onlyArticle(x.a[7]) && !doubled(x.a[0]));
    const noAl = (s: string) => normalizeArabic(s).replace(/^ال/, '');
    const sameLetters = bare.filter(x => x.a[3] && noAl(x.a[0]) === noAl(x.a[3]));
    const feat = (x: { a: Packed }) => x.a[6].split('|');
    const pron = k.startsWith('PRON:'), verb = k.endsWith('|V');
    const pool = pron ? bare.filter(x => !x.a[7].length)
      : verb ? bare.filter(x => !x.a[7].length && feat(x).includes('PERF') && feat(x).includes('3MS') && !feat(x).includes('PASS'))
      : sameLetters.some(x => feat(x).includes('NOM')) ? sameLetters.filter(x => feat(x).includes('NOM')) : sameLetters;
    const best = [...pool].sort((x, y) => y.a[10] - x.a[10])[0]?.a;
    const useLemma = !best;
    const bw = lemmaBw.get(k) ?? '';
    const auto = useLemma
      ? { ar: k.slice(0, k.lastIndexOf('|')), tr: (bw.startsWith('{') ? 'i' : '') + bwToTranslit(bw) }
      : { ar: best?.[0] ?? '', tr: best?.[1] ?? '' };
    const ov = overrides[k] ?? {};
    const face = { ar: ov.ar ?? auto.ar, tr: ov.tr ?? auto.tr };
    const rootOf = mine.find(x => x.a[2])?.a[2] ?? null;
    // A lesson teaches this word when it lists one of its written forms, vowels included (so مِن "from" is
    // never matched to مَن "who").
    const forms = new Set(mine.map(x => x.a[0].normalize('NFC')));
    const inLessons = Object.entries(lessons)
      .filter(([, list]) => list.some(v => forms.has(v.arabic.normalize('NFC')))).map(([slug]) => slug);
    const lay = layer[k];
    const fallback = best?.[9] ?? mine.find(x => x.a[9])?.a[9] ?? null;
    const easy = lay?.easy ?? fallback ?? '';
    const gloss = ov.gloss ?? shortGloss(easy);
    const short = shortGloss(easy);
    const more = easy.length > short.length ? easy.slice(short.length + 2).trim() : null;
    // The example ayah: prefer places where the word is written like the face, then the shortest ayah.
    const all = occ.get(k) ?? [];
    const asFace = all.filter(([ref, i]) => noAl(surface.get(`${ref}:${i + 1}`) ?? '') === noAl(face.ar));
    const pick = pickAyah(asFace.length ? asFace : all, lens);
    return {
      k, ar: face.ar, tr: face.tr, gloss, more, kind: lay?.kind ?? null,
      check: lay ? lay.check : true, root: rootOf, count, lessons: inLessons,
      ayah: { ...pick, words: ayahText(words, pick.ref).slice(pick.from, pick.to) }, twin: false,
    };
  }));
  const faces = new Map<string, number>();
  for (const c of out.flat()) faces.set(c.ar, (faces.get(c.ar) ?? 0) + 1);
  for (const c of out.flat()) c.twin = faces.get(c.ar)! > 1;
  return out;
}
