// src/scripts/flashcards-common.ts
// Small helpers the flashcard pages share: building elements, the set data each page embeds, and per-set
// progress. The pages embed src/data/flashcards/sets.json as <script type="application/json" id="fc-sets">.

import { KNOWN_BOX, dayStart, type Cards } from '../lib/flashcards-schedule';

export type Kid = Node | string | null | undefined | false;
export function h(tag: string, attrs: Record<string, string> = {}, ...kids: Kid[]): HTMLElement {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  for (const k of kids) if (k) n.append(k);
  return n;
}
export const ar = (text: string, extra = ''): HTMLElement =>
  h('span', { class: `ar ${extra}`.trim(), lang: 'ar', dir: 'rtl' }, text);

export interface SetsData { total: number; setSize: number; sets: { n: number; share: number; words: { k: string; count: number }[] }[] }
export function setsData(): { data: SetsData; sets: string[][]; counts: Record<string, number>; setKeys: Set<string> } {
  const data = JSON.parse(document.getElementById('fc-sets')!.textContent!) as SetsData;
  const sets = data.sets.map(s => s.words.map(w => w.k));
  const counts = Object.fromEntries(data.sets.flatMap(s => s.words.map(w => [w.k, w.count])));
  return { data, sets, counts, setKeys: new Set(sets.flat()) };
}

export type SetState = 'done' | 'now' | 'next';
/** Known (box 4 and up) and started words in one set, and what that makes the set. */
export function setProgress(cards: Cards, keys: string[]): { known: number; started: number; state: SetState } {
  const known = keys.filter(k => (cards[k]?.box ?? 0) >= KNOWN_BOX).length;
  const started = keys.filter(k => cards[k]).length;
  return { known, started, state: known === keys.length ? 'done' : started ? 'now' : 'next' };
}

/** Whether this browser lets the page save (private modes and blocked storage throw). */
export function canSave(): boolean {
  try { localStorage.setItem('qg-flashcards-test', '1'); localStorage.removeItem('qg-flashcards-test'); return true; }
  catch { return false; }
}

export const pct = (share: number) => `${(Math.round(share * 1000) / 10).toFixed(1)}%`;
export const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
/** When the next card is due: "later today, at 4:30 PM", "tomorrow", "in 3 days". */
export function whenText(due: number, now: number): string {
  const days = Math.round((dayStart(due) - dayStart(now)) / 86_400_000);
  if (days <= 0) return `later today, at ${new Date(due).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}
export const NO_SAVE = 'Your browser did not let us save. You can still review, but your progress will not stay after you leave.';
