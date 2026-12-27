// src/lib/flashcards-store.ts
// Flashcard progress, kept on this device only (localStorage key qg-flashcards). Versioned like the finder's
// "My words": anything unreadable starts fresh instead of breaking the page. Also brings the finder's saved
// words into a "My words" deck; it reads the finder list but never writes it.

import { BOXES, answer, type Cards, type CardState } from './flashcards-schedule.ts';
import { cardKeyForFinder, mergedKey } from './flashcards-keys.ts';
import type { Saved } from './finder-saved.ts';

export const KEY = 'qg-flashcards';

export interface State { v: 1; cards: Cards; startedAt: number | null; myWords: Cards }
export const empty = (): State => ({ v: 1, cards: {}, startedAt: null, myWords: {} });

/** Add one card's progress; when the word already has progress, the stronger box stays. */
function keepStronger(into: Cards, k: string, c: CardState) {
  if (!into[k] || c.box > into[k].box) into[k] = c;
}

// Reads one deck, dropping broken entries. A word joined to another since it was saved moves to that word's card.
function cleanCards(v: unknown): Cards {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Cards = {};
  for (const [k, c] of Object.entries(v as Record<string, any>)) {
    if (!(Number.isInteger(c?.box) && c.box >= 1 && c.box <= BOXES && Number.isFinite(c?.due))) continue;
    keepStronger(out, mergedKey(k), Number.isFinite(c.seen) ? { box: c.box, due: c.due, seen: c.seen } : { box: c.box, due: c.due });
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

// With every cookie blocked, touching localStorage itself throws, so it is read inside the try.
export function read(storage?: Storage): State {
  try { return parse((storage ?? globalThis.localStorage).getItem(KEY)); } catch { return empty(); }
}
/** False when the browser will not save (private mode, storage full or blocked). */
export function write(s: State, storage?: Storage): boolean {
  try { (storage ?? globalThis.localStorage as Storage).setItem!(KEY, serialize(s)); return true; } catch { return false; }
}

/**
 * Bring finder words into flashcards. Each word lives in one place: a word that is in a set (`setKeys`) joins
 * the set cards; any other word joins the My words deck. The finder's boxes 0–4 use the same gaps as card
 * boxes 1–5, so a word keeps its place and its due time. Words already there are left as they are, so running
 * this again adds only words saved since. A My words entry whose word is in a set by now (new sets came out)
 * moves to the set cards. `state` is the same object when nothing changed. `unmapped` names the finder words that are not single words
 * (opening phrases, attached endings); they stay in the finder.
 */
export function migrate(s: State, finderWords: Saved[], setKeys: Set<string>):
  { state: State; added: string[]; unmapped: string[] } {
  const cards = { ...s.cards }, myWords = { ...s.myWords };
  const added: string[] = [], unmapped: string[] = [];
  let moved = false;
  for (const [k, c] of Object.entries(myWords)) {
    if (!setKeys.has(k)) continue;
    keepStronger(cards, k, c);
    delete myWords[k];
    moved = true;
  }
  for (const w of finderWords) {
    const k = cardKeyForFinder(w.k);
    if (!k) { unmapped.push(w.k); continue; }
    if (cards[k] || myWords[k]) continue;
    const deck = setKeys.has(k) ? cards : myWords;
    deck[k] = { box: Math.min(Math.max(Math.trunc(w.box) + 1, 1), BOXES), due: w.due };
    added.push(k);
  }
  return { state: added.length || moved ? { ...s, cards, myWords } : s, added, unmapped };
}

/** Record an answer in whichever deck holds the word (a new word goes to the set cards). */
export function record(s: State, k: string, knew: boolean, now: number): State {
  return s.myWords[k] ? { ...s, myWords: answer(s.myWords, k, knew, now) } : { ...s, cards: answer(s.cards, k, knew, now) };
}
