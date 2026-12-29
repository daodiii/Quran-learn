// src/scripts/flashcards-review.ts
// /flashcards/review/: today's words, one at a time. Boxes 1–2 are 4-choice cards, the rest flip cards (word
// audio comes later). A new word is shown with its meaning and its verse before it is asked. The study view itself
// (the order, the keys, the bar) is in flashcards-review-shell.ts.

import * as store from '../lib/flashcards-store';
import { session, startAt, cardType, known, learning, isDue } from '../lib/flashcards-schedule';
import { reorder } from '../lib/flashcards-sitting';
import { choiceCard, setsToLoad, type Option } from '../lib/flashcards-choices';
import { readList as readFinderWords } from '../lib/finder-saved';
import { h, ar, setsData, pct, plural, weekSection } from './flashcards-common';
import { ayahLine, facts, lessonLink, wentOver, secondTryTitle, keeper, review, run, seedOf, type Ayah, type Face, type Tally } from './flashcards-review-shell';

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

/** The back of a card. The Arabic word stays beside its meaning, except when the word is already above it (a new word). */
function details(c: Card, withWord = true): HTMLElement {
  return h('div', { class: 'fc-det' },
    h('div', { class: 'fc-vtop' },
      h('div', {}, h('p', { class: 'fc-det-m' }, c.gloss), h('p', { class: 'fc-det-tr' }, c.tr ? h('i', {}, c.tr) : null, c.tr ? ` · ${c.kind}` : c.kind)),
      withWord && ar(c.ar)),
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

const bigWord = (c: Card) => h('p', { class: 'ar fc-word', lang: 'ar', dir: 'rtl' }, c.ar);

function face(k: string, attempt: number): Face {
  const c = cards.get(k)!, type = cardType(deckOf(k)?.box ?? 1, false) === 'choice' ? 'choice' : 'flip';
  const twinLine = c.twin ? ayahLine(c.ayah, true) : null; // two cards look the same: the ayah tells them apart
  const front = type === 'choice'
    ? [h('span', { class: 'fc-kind choice' }, attempt ? 'Again · pick the meaning' : 'Pick the meaning'), bigWord(c), twinLine]
    : [h('span', { class: 'fc-kind flip' }, 'Do you know it?'), bigWord(c), twinLine, h('p', { class: 'sv-tap' }, 'Say the meaning to yourself, then turn the card.')];
  const four = type === 'choice' ? choiceCard({ k: c.k, ar: c.ar, gloss: c.gloss }, options, Math.max(current, setOf(k)), seedOf(k)) : [];
  // A word that comes back has the same four answers in a new order.
  const opts = reorder(four.map(o => ({ text: o.gloss, right: o.k === k })), o => o.right, attempt, seedOf(k));
  return { type, front, back: details(c), means: c.gloss, options: opts };
}
const meet = (k: string) => { const c = cards.get(k)!; return { word: bigWord(c), back: details(c, false), means: c.gloss }; };

function record(k: string, knew: boolean) {
  const s = store.record(kept.latest(), k, knew, Date.now());
  kept.set(s.startedAt == null ? { ...s, startedAt: Date.now() } : s);
}

let asked: string[] = []; // today's words, for the lesson link at the end

function done(t: Tally): HTMLElement {
  const all = { ...kept.state.cards, ...kept.state.myWords }, now = Date.now();
  const k = known(kept.state.cards, counts), busy = learning(kept.state.cards);
  const lesson = t.words ? lessonLink(asked.map(x => cards.get(x)?.lessons ?? [])) : null;
  const acts = h('div', { class: 'fc-acts' }, h('a', { class: 'fc-btn primary', href: '/flashcards/' }, 'Back to Flashcards'));
  if (only) acts.append(h('a', { class: 'fc-btn', href: `/flashcards/set-${only}/` }, `Back to Set ${only}`));
  else if (!mineOnly && current <= sets.length) acts.append(h('a', { class: 'fc-btn', href: `/flashcards/set-${current}/` }, `Look at Set ${current}`));
  return h('div', { class: 'fc-done sv-end' },
    h('h1', { class: 'h1' }, 'Done for today'),
    h('p', {}, t.words ? wentOver(t, 'word') : only ? `Nothing in Set ${only} is due right now.` : 'Nothing is due right now.'),
    notLoaded ? h('p', {}, `${plural(notLoaded, 'word')} did not load. Reload the page to go over ${notLoaded === 1 ? 'it' : 'them'}.`) : null,
    t.again.length ? h('section', {}, h('h2', {}, secondTryTitle(t.again.length)),
      h('ul', { class: 'sv-list' }, ...t.again.map(x => cards.get(x)!).map(c => h('li', {}, ar(c.ar), h('b', {}, c.gloss), c.tr ? h('small', {}, h('i', {}, c.tr)) : null)))) : null,
    Object.keys(all).length ? weekSection(all, now, { title: 'What comes next', what: 'Words' }) : null,
    k.words || busy ? h('p', {},
      k.words ? `You know ${plural(k.words, 'word')}, about ${pct(k.share)} of the Quran’s words. ` : '',
      busy ? `${k.words ? `${busy.toLocaleString('en-US')} more` : plural(busy, 'word')} ${busy === 1 ? 'is' : 'are'} being learned. ` : '',
      'A word counts as known after three right answers spread over four days.') : null,
    lesson ? h('p', {}, 'A lesson that uses today’s words: ', lesson) : null,
    acts);
}

const up = { href: only ? `/flashcards/set-${only}/` : '/flashcards/', text: only ? `Set ${only}` : mineOnly ? 'Flashcards: My words' : 'Flashcards' };

run(up, async () => {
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
  asked = wanted.filter(k => cards.has(k));
  notLoaded = wanted.length - asked.length;
  if (notLoaded && !asked.length) throw new Error('no card loaded');
  review({ up, optionsLabel: 'Pick the meaning', noun: ['word', 'words'], face, meet, record, notice: kept.notice, done },
    due.filter(k => cards.has(k)), s.fresh.filter(k => cards.has(k)));
});
