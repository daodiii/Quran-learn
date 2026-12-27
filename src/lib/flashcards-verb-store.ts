// src/lib/flashcards-verb-store.ts
// Progress in the verb deck, kept on this device only (localStorage key qg-flashcards-verbs). It has its own key, not a
// field in qg-flashcards: a tab left open from an older version would drop that field when it saves. The schedule is the
// words' (seven boxes); 5 new verb forms a day instead of 10 words, because the backs are longer.

import { BOXES, KNOWN_BOX, answer, session, type Cards, type Session } from './flashcards-schedule.ts';

export const KEY = 'qg-flashcards-verbs';
export const NEW_VERBS_PER_DAY = 5;

export interface State { v: 1; cards: Cards; startedAt: number | null }
export const empty = (): State => ({ v: 1, cards: {}, startedAt: null });

const isObject = (v: unknown): v is Record<string, any> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Anything unreadable starts fresh, and one broken card does not take the others with it. */
export function parse(raw: string | null): State {
  try {
    const v = JSON.parse(raw ?? 'null');
    if (!isObject(v) || v.v !== 1 || !isObject(v.cards)) return empty();
    const cards: Cards = {};
    for (const [k, c] of Object.entries(v.cards)) {
      if (!(Number.isInteger(c?.box) && c.box >= 1 && c.box <= BOXES && Number.isFinite(c?.due))) continue;
      cards[k] = Number.isFinite(c.seen) ? { box: c.box, due: c.due, seen: c.seen } : { box: c.box, due: c.due };
    }
    return { v: 1, cards, startedAt: Number.isFinite(v.startedAt) ? v.startedAt : null };
  } catch { return empty(); }
}

type Storage = { getItem(k: string): string | null; setItem?(k: string, v: string): void };

// With every cookie blocked, touching localStorage itself throws, so it is read inside the try.
export function read(storage?: Storage): State {
  try { return parse((storage ?? globalThis.localStorage).getItem(KEY)); } catch { return empty(); }
}
/** False when the browser will not save (private mode, storage full or blocked). */
export function write(s: State, storage?: Storage): boolean {
  try { (storage ?? globalThis.localStorage as Storage).setItem!(KEY, JSON.stringify(s)); return true; } catch { return false; }
}

export const record = (s: State, k: string, knew: boolean, now: number): State => ({ ...s, cards: answer(s.cards, k, knew, now) });

/** Today's verb review: like the words', with 5 new forms a day. One set (`only`) gives all its new forms at once. */
export const verbSession = (cards: Cards, sets: string[][], now: number, opts: { only?: number; today?: number } = {}): Session =>
  session(cards, sets, now, opts.only ? opts : { ...opts, newLimit: NEW_VERBS_PER_DAY });

/** Verb forms known (box 4 and up) and the share of the Quran's verb words (`total`) they make up. */
export function knownForms(cards: Cards, counts: Record<string, number>, total: number): { forms: number; share: number } {
  const keys = Object.keys(cards).filter(k => cards[k].box >= KNOWN_BOX && counts[k]);
  return { forms: keys.length, share: keys.reduce((t, k) => t + counts[k], 0) / total };
}
