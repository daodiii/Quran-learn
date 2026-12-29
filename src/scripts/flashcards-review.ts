// src/scripts/flashcards-review.ts
// /flashcards/review/: today's words, one at a time. Boxes 1–2 are 4-choice cards, the rest flip cards (word
// audio comes later). The card itself (turning, keys, judging) is in flashcards-review-shell.ts.

import * as store from '../lib/flashcards-store';
import { session, startAt, cardType, known, isDue } from '../lib/flashcards-schedule';
import { choiceCard, setsToLoad, type Option } from '../lib/flashcards-choices';
import { readList as readFinderWords } from '../lib/finder-saved';
import { h, setsData, pct, plural } from './flashcards-common';
import { ayahLine, facts, keeper, review, run, seedOf, type Ayah, type Face, type Tally } from './flashcards-review-shell';

interface Card {
  k: string; ar: string; tr: string; gloss: string; more?: string; kind: string; root: string | null;
  count: number; lessons: string[]; twin?: boolean; ayah?: Ayah;
}

const { sets, counts, setKeys } = setsData();
const setIndex = new Map(sets.flatMap((s, n) => s.map(k => [k, n + 1] as const)));
const params = new URLSearchParams(location.search);
const only = Number(params.get('set')) || undefined;
const mineOnly = params.get('deck') === 'mine';
const startN = Number(params.get('start')) || 0;
const kept = keeper(store);

function details(c: Card): HTMLElement {
  return h('div', { class: 'fc-det' },
    h('p', { class: 'fc-det-m' }, c.gloss),
    h('p', { class: 'fc-det-tr' }, c.tr ? h('i', {}, c.tr) : null, c.tr ? ` · ${c.kind}` : c.kind),
    c.more ? h('p', { class: 'fc-det-note' }, c.more) : null,
    ayahLine(c.ayah) ?? h('p', { class: 'fc-det-note' }, h('a', { href: `/resources/find/#w=${encodeURIComponent(c.k)}` }, 'See it in the word finder, with every place it appears')),
    facts(c, 'In the Quran', plural(c.count, 'time')));
}

const cards = new Map<string, Card>();
let options: Option[][] = [];
const deckOf = (k: string) => kept.state.myWords[k] ?? kept.state.cards[k];
const setOf = (k: string) => setIndex.get(k) ?? 0;
let current = 1; // the set new words come from: one saved word from Set 47 does not make a beginner's Set 47
let notLoaded = 0; // words due today whose file did not load

function face(k: string): Face {
  const c = cards.get(k)!, type = cardType(deckOf(k)?.box ?? 1, false) === 'choice' ? 'choice' : 'flip';
  const word = h('p', { class: 'ar fc-word', lang: 'ar', dir: 'rtl' }, c.ar);
  const twinLine = c.twin ? ayahLine(c.ayah, true) : null; // two cards look the same: the ayah tells them apart
  const front = type === 'choice'
    ? [h('span', { class: 'fc-kind choice' }, 'Pick the meaning'), word, twinLine, h('p', { class: 'fc-q' }, 'What does it mean?')]
    : [h('span', { class: 'fc-kind flip' }, 'Do you know it?'), word, twinLine];
  const opts = type === 'choice' ? choiceCard({ k: c.k, ar: c.ar, gloss: c.gloss }, options, Math.max(current, setOf(k)), seedOf(k)) : [];
  return { type, front, back: details(c), means: c.gloss, options: opts.map(o => ({ text: o.gloss, right: o.k === k })) };
}

function record(k: string, knew: boolean) {
  const s = store.record(kept.latest(), k, knew, Date.now());
  kept.set(s.startedAt == null ? { ...s, startedAt: Date.now() } : s);
}

function done(tally: Tally): HTMLElement {
  const k = known(kept.state.cards, counts);
  const items: HTMLElement[] = [];
  if (tally.seen) {
    items.push(h('li', {}, `You went over ${plural(tally.seen, 'word')}. ${tally.up} moved up${tally.back ? `, ${tally.back} come back in 10 minutes` : ''}.`));
    if (tally.fresh) items.push(h('li', {}, `${plural(tally.fresh, 'new word')} started.`));
  } else items.push(h('li', {}, only ? `Nothing in Set ${only} is due right now.` : 'Nothing is due right now.'));
  if (notLoaded) items.push(h('li', {}, `${plural(notLoaded, 'word')} did not load. Reload the page to go over ${notLoaded === 1 ? 'it' : 'them'}.`));
  const acts = h('div', { class: 'fc-acts' }, h('a', { class: 'fc-btn primary', href: '/flashcards/' }, 'Back to Flashcards'));
  if (only) acts.append(h('a', { class: 'fc-btn', href: `/flashcards/set-${only}/` }, `Back to Set ${only}`));
  return h('div', { class: 'fc-done' },
    h('h1', { class: 'h1' }, 'Done for today'),
    h('ul', {}, ...items),
    k.words ? h('p', {}, `You know ${plural(k.words, 'word')}, about ${pct(k.share)} of the Quran’s words.`) : null,
    acts);
}

run(async () => {
  // Finder words saved since the last visit to /flashcards/ join here too (the finder list is only read).
  const before = kept.latest();
  const moved = store.migrate(before, readFinderWords(), setKeys);
  if (moved.state !== before) kept.set(moved.state);
  if (startN > 1) kept.set({ ...kept.state, cards: startAt(kept.state.cards, sets, startN, Date.now()), startedAt: kept.state.startedAt ?? Date.now() });
  const now = Date.now(), state = kept.state;
  const all = session(state.cards, sets, now, { only });
  const s = mineOnly ? { due: [], fresh: [] } : all;
  current = only ?? all.set ?? sets.length;
  const mine = only ? [] : Object.entries(state.myWords).filter(([, c]) => isDue(c, now));
  // Load only the sets this review needs; the others stay empty lists.
  const load = setsToLoad([...s.due, ...s.fresh].map(setOf).filter(n => n > 0), current, sets.length);
  options = sets.map(() => []);
  // One file that does not load leaves its words for next time; the rest still run.
  await Promise.all(load.map(async n => {
    const list: Card[] = await fetch(`/data/flashcards/set-${n}.json`).then(async r => (r.ok ? (await r.json()).cards : [])).catch(() => []);
    for (const c of list) cards.set(c.k, c);
    options[n - 1] = list.map(c => ({ k: c.k, ar: c.ar, gloss: c.gloss }));
  }));
  // Words saved in the finder that are not in the sets have no card file: build their card from the finder's
  // plain meanings, loaded only when such a word is due.
  const missing = mine.map(([k]) => k).filter(k => !cards.has(k));
  if (missing.length) {
    // If the meanings do not load, those words wait for the next visit; set cards still run.
    const layer: Record<string, { easy: string; kind: string; r?: string[]; n: number }> = await fetch('/data/finder-layer.json').then(r => (r.ok ? r.json() : {})).catch(() => ({}));
    for (const k of missing) {
      const e = layer[k]; if (!e) continue;
      const [gloss, ...more] = e.easy.replace(/\bGod\b/g, 'Allah').split(': '); // the cards say Allah
      cards.set(k, { k, ar: k.slice(0, k.lastIndexOf('|')).replace(/\d+$/, ''), tr: '', gloss, more: more.join(': ') || undefined,
        kind: e.kind, root: e.r?.[0] ?? null, count: e.n, lessons: [] });
    }
  }
  const due = [...s.due.map(k => [k, state.cards[k].due] as const), ...mine.map(([k, c]) => [k, c.due] as const)]
    .sort((a, b) => a[1] - b[1]).map(([k]) => k);
  const wanted = [...due, ...s.fresh];
  const queue = wanted.filter(k => cards.has(k));
  notLoaded = wanted.length - queue.length;
  if (notLoaded && !queue.length) throw new Error('no card loaded');
  review({
    up: { href: only ? `/flashcards/set-${only}/` : '/flashcards/', text: only ? `Set ${only}` : mineOnly ? 'Flashcards: My words' : 'Flashcards' },
    optionsLabel: 'Pick the meaning', face, box: k => deckOf(k)?.box, record, notice: kept.notice, done,
  }, queue);
});
