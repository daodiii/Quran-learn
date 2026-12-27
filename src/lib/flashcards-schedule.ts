// src/lib/flashcards-schedule.ts
// When a flashcard comes back and what kind of card it is. A seven-box ladder (Leitner), like the finder's
// "My words" but longer: knew it moves a word up one box, not yet sends it back to box 1. The box sets both the
// wait and the card type. Pure functions that take `now`; storage lives in flashcards-store.ts.

/** `seen` is when a new word was first answered (words from "Start at" or the finder have none), so the daily limit on new words survives a reload. */
export interface CardState { box: number; due: number; seen?: number }
export type Cards = Record<string, CardState>;
export type CardType = 'choice' | 'flip' | 'audio';

const MIN = 60_000, DAY = 86_400_000;
export const GAPS = [10 * MIN, 1 * DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY, 60 * DAY]; // wait after box 1…7
export const BOXES = GAPS.length;
export const KNOWN_BOX = 4;           // a word counts as known from box 4
export const TOTAL_WORDS = 77_429;    // words in the Quran (corpus 0.4)
export const NEW_PER_DAY = 10;

/** Record one answer. A word never seen before counts as box 1, so knowing it moves it to box 2. */
export function answer(cards: Cards, k: string, knew: boolean, now: number): Cards {
  const box = knew ? Math.min((cards[k]?.box ?? 1) + 1, BOXES) : 1;
  const seen = cards[k] ? cards[k].seen : now; // a word that was already in a box is not a new word today
  return { ...cards, [k]: { box, due: now + GAPS[box - 1], ...(seen === undefined ? {} : { seen }) } };
}

/** Local midnight before `now`: the start of the learner's day. */
export function dayStart(now: number): number {
  const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime();
}

/** Boxes 1–2: pick from 4. Boxes 3–5: flip. Boxes 6–7: audio only, or flip while there is no word audio. */
export function cardType(box: number, hasWordAudio: boolean): CardType {
  if (box <= 2) return 'choice';
  if (box >= 6 && hasWordAudio) return 'audio';
  return 'flip';
}

export interface Session { due: string[]; fresh: string[]; set: number | null }

/**
 * Today's review: every due card (oldest first), then new words from the next unfinished set, up to `newLimit`
 * a day: words first answered since `today` (local midnight) count against it, so a reload brings no extra.
 * `only` (1-based) limits both to one set, for the set pages; there the learner chose the set, so all its new
 * words come at once, with no daily limit (unless `newLimit` is given). `set` is the set the new words come from.
 */
export function session(cards: Cards, sets: string[][], now: number,
  opts: { newLimit?: number; only?: number; today?: number } = {}): Session {
  const { only, today = dayStart(now) } = opts;
  const startedToday = Object.values(cards).filter(c => (c.seen ?? -Infinity) >= today).length;
  const newLimit = only ? (opts.newLimit ?? Infinity) : Math.max(0, (opts.newLimit ?? NEW_PER_DAY) - startedToday);
  const scope = only ? new Set(sets[only - 1] ?? []) : null;
  const due = Object.entries(cards)
    .filter(([k, c]) => c.due <= now && (!scope || scope.has(k)))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([k]) => k);
  const order = only ? [only - 1] : sets.map((_, i) => i);
  for (const i of order) {
    const left = (sets[i] ?? []).filter(k => !cards[k]);
    if (left.length) return { due, fresh: left.slice(0, newLimit), set: i + 1 };
  }
  return { due, fresh: [], set: null };
}

/**
 * "I'm on Set N": the words of Sets 1…N−1 start in box 3 (flip cards, light review) and new words come from
 * Set N. They come back one set a day from tomorrow, so no day brings more than a set's worth.
 * Words already started keep their place.
 */
export function startAt(cards: Cards, sets: string[][], n: number, now: number): Cards {
  const out = { ...cards };
  sets.slice(0, Math.max(0, n - 1)).forEach((set, i) => {
    for (const k of set) if (!out[k]) out[k] = { box: 3, due: now + (i + 1) * DAY };
  });
  return out;
}

/** Words known (box 4 and up) and the share of the Quran's words they make up. */
export function known(cards: Cards, counts: Record<string, number>): { words: number; share: number } {
  let words = 0, sum = 0;
  for (const [k, c] of Object.entries(cards)) {
    if (c.box < KNOWN_BOX) continue;
    words++;
    sum += counts[k] ?? 0;
  }
  return { words, share: sum / TOTAL_WORDS };
}
