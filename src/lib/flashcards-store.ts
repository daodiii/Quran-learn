// src/lib/flashcards-store.ts
// Flashcard progress, kept on this device only (localStorage key qg-flashcards). Versioned like the finder's
// "My words": anything unreadable starts fresh instead of breaking the page. Also brings the finder's saved
// words into a "My words" deck; it reads the finder list but never writes it.

import { BOXES, type Cards } from './flashcards-schedule.ts';
import { cardKeyForFinder } from './flashcards-keys.ts';
import type { Saved } from './finder-saved.ts';

export const KEY = 'qg-flashcards';

export interface State { v: 1; cards: Cards; startedAt: number | null; myWords: Cards }
export const empty = (): State => ({ v: 1, cards: {}, startedAt: null, myWords: {} });

function cleanCards(v: unknown): Cards {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Cards = {};
  for (const [k, c] of Object.entries(v as Record<string, any>)) {
    if (Number.isInteger(c?.box) && c.box >= 1 && c.box <= BOXES && Number.isFinite(c?.due)) out[k] = { box: c.box, due: c.due };
  }
  return out;
}

export function parse(raw: string | null): State {
  if (!raw) return empty();
  try {
    const v = JSON.parse(raw);
    if (!v || v.v !== 1 || !v.cards || typeof v.cards !== 'object' || Array.isArray(v.cards)) return empty();
    return { v: 1, cards: cleanCards(v.cards), startedAt: Number.isFinite(v.startedAt) ? v.startedAt : null, myWords: cleanCards(v.myWords) };
  } catch { return empty(); }
}
export const serialize = (s: State): string => JSON.stringify(s);

type Storage = { getItem(k: string): string | null; setItem?(k: string, v: string): void };

export function read(storage: Storage = globalThis.localStorage): State {
  try { return parse(storage.getItem(KEY)); } catch { return empty(); }
}
/** False when the browser will not save (private mode, storage full or blocked). */
export function write(s: State, storage: Storage = globalThis.localStorage): boolean {
  try { storage.setItem!(KEY, serialize(s)); return true; } catch { return false; }
}

/**
 * Bring finder words into the My words deck. The finder's boxes 0–4 use the same gaps as card boxes 1–5,
 * so a word keeps its place and its due time. Words already in the deck are left as they are, so running
 * this again adds only words saved since. `unmapped` names the finder words that are not single words
 * (opening phrases, attached endings); they stay in the finder.
 */
export function migrate(s: State, finderWords: Saved[]): { state: State; added: string[]; unmapped: string[] } {
  const myWords = { ...s.myWords };
  const added: string[] = [], unmapped: string[] = [];
  for (const w of finderWords) {
    const k = cardKeyForFinder(w.k);
    if (!k) { unmapped.push(w.k); continue; }
    if (myWords[k]) continue;
    myWords[k] = { box: Math.min(Math.max(Math.trunc(w.box) + 1, 1), BOXES), due: w.due };
    added.push(k);
  }
  return { state: added.length ? { ...s, myWords } : s, added, unmapped };
}
