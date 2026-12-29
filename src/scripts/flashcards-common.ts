// src/scripts/flashcards-common.ts
// Small helpers the flashcard pages share: building elements, the set data each page embeds, and per-set
// progress. The pages embed src/data/flashcards/sets.json as <script type="application/json" id="fc-sets">.

import { KNOWN_BOX, dayStart, weekAhead, type Cards } from '../lib/flashcards-schedule';

export type Kid = Node | string | null | undefined | false;
export function h(tag: string, attrs: Record<string, string> = {}, ...kids: Kid[]): HTMLElement {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  for (const k of kids) if (k) n.append(k);
  return n;
}
export const ar = (text: string, extra = ''): HTMLElement =>
  h('span', { class: `ar ${extra}`.trim(), lang: 'ar', dir: 'rtl' }, text);

export const icon = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
};
export const svg = (s: string) => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild as Node; };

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

/**
 * The next seven days: how many words come back on each, today first. A day with nothing shows a tick for today and a
 * grey 0 for a later day. `what` is "Words" or "Forms"; `id` keeps the heading's id apart when a page has two.
 */
export function weekSection(cards: Cards, now: number, opts: { title: string; what: string; id?: string }): HTMLElement {
  const days = weekAhead(cards, now), id = opts.id ?? 'week-h';
  const name = (i: number) => i === 0 ? 'Today' : new Date(dayStart(now) + i * 86_400_000 + 43_200_000).toLocaleDateString('en-US', { weekday: 'short' });
  return h('section', { class: 'fc-week', 'aria-labelledby': id },
    h('h2', { id }, opts.title),
    h('p', {}, `${opts.what} that come back for review each day. New ${opts.what.toLowerCase()} come after them.`),
    h('ol', {}, ...days.map((n, i) => h('li', { class: [i ? '' : 'today', n ? '' : i ? 'none' : 'ok'].filter(Boolean).join(' ') },
      h('small', {}, name(i)),
      n || i ? h('b', {}, String(n)) : h('b', {}, svg(icon.tick), h('span', { class: 'vh' }, 'nothing left'))))));
}
