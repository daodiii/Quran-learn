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

/**
 * A card is due when its time has come. A word in box 1 was missed (or has just been saved from the finder), and it is
 * due at once: it stays in today's review until it is right once, also after a reload.
 */
export const isDue = (c: CardState, now: number): boolean => c.due <= now || c.box === 1;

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
    .filter(([k, c]) => isDue(c, now) && (!scope || scope.has(k)))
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

/**
 * How many words come back on each of the next seven days, today first. Today holds what is due now and what falls
 * due before midnight. Made from the saved due times only, so a word answered tomorrow is not yet in a later day.
 */
export function weekAhead(cards: Cards, now: number): number[] {
  const days = Array<number>(7).fill(0), start = dayStart(now);
  for (const c of Object.values(cards)) {
    const day = isDue(c, now) ? 0 : Math.round((dayStart(c.due) - start) / DAY);
    if (day < days.length) days[day]++;
  }
  return days;
}

/** The next review after everything due now: when it starts, and how many words fall due on that day. */
export function nextReview(cards: Cards, now: number): { at: number; words: number } | null {
  const later = Object.values(cards).filter(c => !isDue(c, now));
  if (!later.length) return null;
  const at = later.reduce((m, c) => Math.min(m, c.due), Infinity), day = dayStart(at);
  return { at, words: later.filter(c => dayStart(c.due) === day).length };
}

/** Words started but not yet known (boxes 1 to 3). */
export const learning = (cards: Cards): number => Object.values(cards).filter(c => c.box < KNOWN_BOX).length;

/**
 * Words answered since midnight. No answer time is saved: it is the due time less the wait of the card's box.
 * Only words first met in the flashcards count (they have `seen`): a word placed by "Start at" or brought from the
 * finder has a due time that no answer made, so it would be counted on a day it was never answered.
 */
export function answeredToday(cards: Cards, now: number): number {
  const start = dayStart(now);
  return Object.values(cards).filter(c => {
    if (c.seen === undefined) return false;
    const at = c.due - GAPS[c.box - 1];
    return at >= start && at <= now;
  }).length;
}

/**
 * How many of these words were first answered today. The home pages ask this of the set the new words come from:
 * new words still to come are "left" from a sitting only when that set was begun today. When a sitting ends a set
 * with part of the day's new words unused, the next set offers the rest, and that is a fresh start, not a stop.
 */
export function begunToday(cards: Cards, keys: string[], now: number): number {
  const start = dayStart(now);
  return keys.filter(k => (cards[k]?.seen ?? -Infinity) >= start).length;
}

/** Words missed and not yet right again: box 1, put there by an answer (see answeredToday for why `seen`). */
export const missed = (cards: Cards): number => Object.values(cards).filter(c => c.box === 1 && c.seen !== undefined).length;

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
