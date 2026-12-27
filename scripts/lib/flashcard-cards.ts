// scripts/lib/flashcard-cards.ts
// Card data for each flashcard set: the face, transliteration, meaning, root, count, the lessons that teach the
// word, and one short ayah with the word marked. Everything comes from data the site already has:
//   - the corpus file (ayah text, Tanzil Uthmani split into words; which word is which lemma)
//   - public/data/word-lookup.json (written forms, transliteration, root, glosses)
//   - public/data/finder-layer.json (the finder's plain meaning; `check` = not yet confirmed by a reader)
//   - src/data/vocab/lessons.json (the words each lesson teaches)
//   - src/data/flashcards/ayah-words.json (what each word of the example ayahs means, in that ayah)
// Nothing here invents Arabic or meanings.

import type { WordOccurrence } from './group-words.ts';
import { bwToArabicSurface } from './bw-surface.ts';
import { bwToTranslit } from './buckwalter.ts';
import { normalizeArabic } from '../../src/lib/arabic-normalize.ts';
import { cardKey, mergedKey, lemmaStem, type SetsFile } from './flashcard-sets.ts';

// en: the meaning of each word in `words`, in this ayah (null when none has been written yet).
export interface CardAyah { ref: string; at: number; from: number; to: number; len: number; words: string[]; en: string[] | null }
export type AyahWords = Record<string, { from: number; en: string[] }>;
export interface Card {
  k: string; ar: string; tr: string; gloss: string; more: string | null; kind: string | null;
  check: boolean; root: string | null; count: number; lessons: string[]; ayah: CardAyah;
  twin: boolean;   // another card has the same Arabic face (mā, lā): the review shows the ayah line on the front
}
export type Overrides = Record<string, { ar?: string; tr?: string; gloss?: string; more?: string | null; ayah?: string }>;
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

// occ: [ayah ref, 0-based word index]. Shortest ayah wins, then the first in the Quran. A cut never starts right
// after a "not", which would turn the meaning round (8:17 "and you did not throw").
export function pickAyah(occ: [string, number][], lens: Map<string, number>,
  isNot: (ref: string, i: number) => boolean = () => false): Omit<CardAyah, 'words' | 'en'> {
  const [ref, at] = [...occ].sort((x, y) =>
    (lens.get(x[0])! - lens.get(y[0])!) || (refOrder(x[0]) - refOrder(y[0])) || (x[1] - y[1]))[0];
  const len = lens.get(ref)!;
  if (len <= MAX_WORDS) return { ref, at, from: 0, to: len, len };
  let from = Math.max(0, Math.min(at - 5, len - MAX_WORDS));
  while (from > 0 && isNot(ref, from - 1)) from--;
  return { ref, at, from, to: from + MAX_WORDS, len };
}

// "from, of, out of: shows where something comes from" → "from, of, out of"
export function shortGloss(easy: string): string {
  const i = easy.indexOf(': ');
  return (i < 0 ? easy : easy.slice(0, i)).trim();
}

// The corpus dictionary form as a card can show it: no number that tells two entries apart (عَاد2), and no first
// letter doubled by the word before (مَّوْعِد).
export const dictForm = (k: string) =>
  k.slice(0, k.lastIndexOf('|')).replace(/\d+$/, '').replace(/^(.[\u064B-\u0650\u0652]*)\u0651/, '$1');

// Some verb entries are cut-off stems (جَرَيْ, عَقَلُ) or passives (بُشِّرَ). Fit to show: a whole "he did" form, ending in -a or
// -ā and not starting with -u-, or a whole "he does" form (يَشْعُرُ).
export const wholeVerb = (lemma: string, everPast: boolean) =>
  (everPast && /(\u064E\u0651?|[اى]\u0670?\u0653?)$/.test(lemma) && !/^.\u064F/.test(lemma) && !/^اسْتُ/.test(lemma))
  || /^ي.*\u064F\u0651?$/.test(lemma);

// The card key of one lookup entry, or null for a pronoun entry with no person, gender and number.
function keyOf(a: Packed): string | null {
  if (a[4] !== 'PRON' || a[3] !== '') return mergedKey(`${a[3]}|${a[4]}`);
  const pgn = a[6].split('|').find(t => /^\d[MF]?[SDP]$/.test(t));
  return pgn ? `PRON:${pgn}|PRON` : null;
}

// The cards say "Allah", as Sahih International does. The finder's own text keeps "God", and so does the card for the
// name itself ("Allah, God").
export const sayAllah = (k: string, text: string) => k === 'الْلَّه|PN' ? text : text.replace(/\bGod\b/g, 'Allah');

export function buildCards(
  sets: SetsFile, words: WordOccurrence[],
  lookup: Record<string, Packed[]>, layer: Record<string, LayerEntry>, lessons: Lessons, overrides: Overrides = {},
  ayahWords: AyahWords = {},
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
  const nots = new Set(words.filter(w => w.stems.some(s => s.pos === 'NEG' || s.pos === 'PRO')).map(w => w.key));
  const isNot = (ref: string, i: number) => nots.has(`${ref}:${i + 1}`);
  const surface = new Map(words.map(w => [w.key, bwToArabicSurface(w.surfaceBw)]));
  const byKey = new Map<string, { a: Packed }[]>();
  for (const a of Object.values(lookup).flat()) {
    const k = keyOf(a);
    if (k && wanted.has(k)) byKey.set(k, [...(byKey.get(k) ?? []), { a }]);
  }

  const out: Card[][] = sets.sets.map(s => s.words.map(({ k, count }) => {
    const mine = byKey.get(k) ?? [];
    // Face. Pronouns: the most common standalone form. Verbs: the "he did" form (past, 3rd person, active) as the
    // Quran writes it, else the dictionary form. Others: a real Quran form with the same letters as the dictionary
    // form (not a plural), the subject (-u) form when there is one. Never with wa-/bi- or endings attached, and never
    // with a first letter doubled by the word before (رَّحِيمٌ after al-). "the" (al-) may stay.
    const doubled = (s: string) => /^.[\u064B-\u0650\u0652]*\u0651/.test(s);
    const onlyArticle = (pre: string[]) => pre.every(p => p.endsWith('|Al+'));
    // A small mīm on the last letter (بَابٌۢ) belongs to the word after it, not to this word.
    const joinsNext = (s: string) => /[\u06E2\u06ED]$/.test(s);
    const bare = mine.filter(x => !x.a[8].length && onlyArticle(x.a[7]) && !doubled(x.a[0]) && !joinsNext(x.a[0]));
    const noAl = (s: string) => normalizeArabic(s).replace(/^ال/, '');
    const sameLetters = bare.filter(x => x.a[3] && noAl(x.a[0]) === noAl(x.a[3].replace(/\d+$/, '')));
    const feat = (x: { a: Packed }) => x.a[6].split('|');
    const pron = k.startsWith('PRON:'), verb = k.endsWith('|V');
    const he = (tense: string) => bare.filter(x => !x.a[7].length && feat(x).includes(tense) && feat(x).includes('3MS') && !feat(x).includes('PASS'));
    const past = verb ? he('PERF') : [];
    // No "he did" form and no whole dictionary form: show "he does" (يَجْرِى), the plain present when there is one.
    // Failing that, its most common form with nothing attached (يَعْقِلُونَ).
    const cutOff = verb && !past.length && !wholeVerb(dictForm(k), mine.some(x => feat(x).includes('PERF')));
    const present = cutOff ? he('IMPF') : [];
    const anyForm = cutOff && !present.length ? bare.filter(x => !x.a[7].length && !feat(x).includes('PASS')) : [];
    const plain = present.filter(x => !feat(x).some(t => t.startsWith('MOOD:')));
    const pool = pron ? bare.filter(x => !x.a[7].length)
      : verb ? (past.length ? past : plain.length ? plain : present.length ? present : anyForm)
      : sameLetters.some(x => feat(x).includes('NOM')) ? sameLetters.filter(x => feat(x).includes('NOM')) : sameLetters;
    const best = [...pool].sort((x, y) => y.a[10] - x.a[10])[0]?.a;
    const useLemma = !best;
    const bw = lemmaBw.get(k) ?? '';
    const auto = useLemma
      ? { ar: dictForm(k), tr: (bw.startsWith('{') ? 'i' : '') + bwToTranslit(bw.replace(/\d+$/, '').replace(/^(.[aiuo]?)~/, '$1')) }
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
    const more = ov.more !== undefined ? ov.more : easy.length > short.length ? easy.slice(short.length + 2).trim() : null;
    // The example ayah: prefer places where the word is written like the face, then the shortest ayah.
    const all = occ.get(k) ?? [];
    const asFace = all.filter(([ref, i]) => noAl(surface.get(`${ref}:${i + 1}`) ?? '') === noAl(face.ar));
    const named = all.filter(([ref]) => ref === ov.ayah);
    if (ov.ayah && !named.length) throw new Error(`${k}: ${ov.ayah} does not contain this word`);
    const pick = pickAyah(named.length ? named : asFace.length ? asFace : all, lens, isNot);
    const aw = ayahWords[pick.ref];
    const en = aw && pick.from >= aw.from && pick.to <= aw.from + aw.en.length ? aw.en.slice(pick.from - aw.from, pick.to - aw.from) : null;
    return {
      k, ar: face.ar, tr: face.tr, gloss: sayAllah(k, gloss), more: more && sayAllah(k, more), kind: lay?.kind ?? null,
      check: lay ? lay.check : true, root: rootOf, count, lessons: inLessons,
      ayah: { ...pick, words: ayahText(words, pick.ref).slice(pick.from, pick.to), en }, twin: false,
    };
  }));
  const faces = new Map<string, number>();
  for (const c of out.flat()) faces.set(c.ar, (faces.get(c.ar) ?? 0) + 1);
  for (const c of out.flat()) c.twin = faces.get(c.ar)! > 1;
  return out;
}
