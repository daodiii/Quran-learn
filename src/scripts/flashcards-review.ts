// src/scripts/flashcards-review.ts
// /flashcards/review/: today's cards, one at a time. Boxes 1–2 are 4-choice cards, the rest flip cards (word
// audio comes later). Every answer is saved at once, so a reload keeps it. Keys: 1–4 pick, Space turns over
// or moves on, J or ← "Not yet", K or → "I knew it".

import * as store from '../lib/flashcards-store';
import { session, startAt, cardType, known, type CardType } from '../lib/flashcards-schedule';
import { choiceCard, setsToLoad, type Option } from '../lib/flashcards-choices';
import { ayahAudioUrl, parseAyahRef } from '../lib/ayah-ref';
import { readList as readFinderWords } from '../lib/finder-saved';
import { h, ar, setsData, canSave, pct, plural, NO_SAVE } from './flashcards-common';

interface Card {
  k: string; ar: string; tr: string; gloss: string; more?: string; kind: string; root: string | null;
  count: number; lessons: string[]; twin?: boolean;
  ayah?: { ref: string; at: number; from: number; to: number; len: number; words: string[]; en?: string[] | null };
}

const { sets, counts, setKeys } = setsData();
const setIndex = new Map(sets.flatMap((s, n) => s.map(k => [k, n + 1] as const)));
const lessonTitles: Record<string, string> = JSON.parse(document.getElementById('fc-lessons')!.textContent!);
const root = document.getElementById('review')!;
const say = (text: string) => { const s = document.getElementById('say')!; s.textContent = ''; s.textContent = text; };
const params = new URLSearchParams(location.search);
const only = Number(params.get('set')) || undefined;
const mineOnly = params.get('deck') === 'mine';
const startN = Number(params.get('start')) || 0;

const icon = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
};
const svg = (s: string) => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild as Node; };

let state = store.read();
let saveFailed = !canSave();
function save() {
  if (store.write(state)) return;
  if (!saveFailed) { saveFailed = true; root.prepend(h('p', { class: 'fc-status', role: 'status' }, NO_SAVE)); }
}

// ---------- the back of a card ----------
// The example ayah. On the back every word has its meaning under it; on the front of a look-alike card the
// meanings would give the answer away.
function ayahLine(c: Card, onFront = false): HTMLElement | null {
  const a = c.ayah; if (!a) return null;
  const en = onFront ? null : a.en;
  const p = h('p', { class: en ? 'fc-ayah-ar fc-wbw' : 'fc-ayah-ar', lang: 'ar', dir: 'rtl' });
  if (a.from > 0) p.append('… ');
  a.words.forEach((w, i) => {
    if (i) p.append(' ');
    const word = i === a.at - a.from ? h('mark', { class: 'fc-hit' }, w) : w;
    p.append(en ? h('span', {}, h('span', {}, word), h('small', { lang: 'en', dir: 'ltr' }, en[i])) : word);
  });
  if (a.to < a.len) p.append(' …');
  if (onFront) return h('figure', { class: 'fc-ayah' }, p, h('figcaption', {}, h('span', {}, `Quran ${a.ref}`)));
  const ref = parseAyahRef(a.ref);
  const play = ref ? h('button', { type: 'button', class: 'fc-play ayah-play', 'data-audio-src': ayahAudioUrl(ref), 'aria-label': `Play the recitation of ${a.ref}` }, svg(icon.play), h('span', {}, 'Listen')) : null;
  return h('figure', { class: 'fc-ayah' }, p, h('figcaption', {}, h('span', {}, en ? `Quran ${a.ref}, word by word` : `Quran ${a.ref}`), play));
}

function details(c: Card): HTMLElement {
  const facts = h('dl', { class: 'fc-facts' });
  if (c.root) facts.append(h('div', {}, h('dt', {}, 'Root'), h('dd', {}, h('a', { href: `/resources/find/#root=${encodeURIComponent(c.root)}` }, ar(c.root, 'fc-root')))));
  facts.append(h('div', {}, h('dt', {}, 'In the Quran'), h('dd', {}, plural(c.count, 'time'))));
  const ls = c.lessons.filter(l => lessonTitles[l]);
  if (ls.length) {
    const dd = h('dd', {});
    ls.slice(0, 3).forEach((l, i) => { if (i) dd.append(', '); dd.append(h('a', { href: `/learn/${l}/` }, lessonTitles[l])); });
    if (ls.length > 3) dd.append(` and ${ls.length - 3} more`);
    facts.append(h('div', {}, h('dt', {}, 'In lessons'), dd));
  }
  return h('div', { class: 'fc-det' },
    h('p', { class: 'fc-det-m' }, c.gloss),
    h('p', { class: 'fc-det-tr' }, c.tr ? h('i', {}, c.tr) : null, c.tr ? ` · ${c.kind}` : c.kind),
    c.more ? h('p', { class: 'fc-det-note' }, c.more) : null,
    ayahLine(c) ?? h('p', { class: 'fc-det-note' }, h('a', { href: `/resources/find/#w=${encodeURIComponent(c.k)}` }, 'See it in the word finder, with every place it appears')),
    facts);
}

// ---------- the review ----------
let cards = new Map<string, Card>();
let options: Option[][] = [];
let queue: string[] = [];
let i = 0;
const tally = { seen: 0, up: 0, back: 0, fresh: 0 };
let onKey: ((e: KeyboardEvent) => void) | null = null;

const deckOf = (k: string) => state.myWords[k] ?? state.cards[k];
const setOf = (k: string) => setIndex.get(k) ?? 0;
let current = 1; // the set new words come from: one saved word from Set 47 does not make a beginner's Set 47
let notLoaded = 0; // words due today whose file did not load
const seedOf = (k: string) => [...`${k}|${new Date().toDateString()}`].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) | 0, 7);

function top(): HTMLElement {
  const back = h('a', { href: only ? `/flashcards/set-${only}/` : '/flashcards/' }, svg(icon.back), only ? `Set ${only}` : mineOnly ? 'Flashcards: My words' : 'Flashcards');
  const bar = h('div', { class: 'fc-prog', 'aria-hidden': 'true' }, h('i', { style: `--p:${(i / queue.length) * 100}%` }));
  return h('div', {}, h('div', { class: 'fc-rv-top' }, back, h('span', {}, `${i + 1} of ${queue.length}`)), bar);
}

function answer(k: string, knew: boolean) {
  const before = deckOf(k)?.box ?? 0;
  if (!deckOf(k)) tally.fresh++;
  // Start from what is saved now, so another open tab's answers are not overwritten.
  if (!saveFailed) state = store.read();
  state = store.record(state, k, knew, Date.now());
  if (state.startedAt == null) state = { ...state, startedAt: Date.now() };
  save();
  tally.seen++;
  if (knew && deckOf(k)!.box > before) tally.up++;
  if (!knew) tally.back++;
}

function next() { i++; show(); }

function show() {
  if (onKey) document.removeEventListener('keydown', onKey);
  onKey = null;
  if (i >= queue.length) return done();
  const k = queue[i], c = cards.get(k)!;
  const type: CardType = cardType(deckOf(k)?.box ?? 1, false);
  const front = h('div', { class: 'fc-face front' });
  const back = h('div', { class: 'fc-face back' }, details(c));
  const card = h('div', { class: 'fc-card' }, front, back);
  const word = h('p', { class: 'ar fc-word', lang: 'ar', dir: 'rtl' }, c.ar);
  const twinLine = c.twin ? ayahLine(c, true) : null; // two cards look the same: the ayah tells them apart
  const flip = () => { card.classList.add('flipped'); };
  const under = h('div', { class: 'fc-under' });

  if (type === 'choice') {
    const opts = choiceCard({ k: c.k, ar: c.ar, gloss: c.gloss }, options, Math.max(current, setOf(k)), seedOf(k));
    front.append(h('div', { class: 'fc-front' }, h('span', { class: 'fc-kind choice' }, 'Pick the meaning'), word, twinLine, h('p', { class: 'fc-q' }, 'What does it mean?')));
    const group = h('div', { class: 'fc-opts', role: 'group', 'aria-label': 'Pick the meaning' });
    let picked = false;
    const nextBtn = h('button', { type: 'button', class: 'fc-btn primary', hidden: '' }, 'Next card ', h('kbd', {}, 'Space'));
    nextBtn.addEventListener('click', next);
    const pick = (n: number) => {
      if (picked) return;
      picked = true;
      const right = opts[n].k === k;
      [...group.children].forEach((b, j) => {
        const el = b as HTMLElement;
        el.setAttribute('aria-disabled', 'true');
        if (opts[j].k === k) { el.classList.add('right'); el.append(h('span', { class: 'fc-otag' }, svg(icon.tick), 'Correct')); }
        else if (j === n) { el.classList.add('wrong'); el.append(h('span', { class: 'fc-otag' }, svg(icon.cross), 'Your pick')); }
        else el.classList.add('dim');
      });
      answer(k, right);
      say(right ? `Correct: ${c.gloss}.` : `Not quite. It means ${c.gloss}.`);
      flip();
      nextBtn.hidden = false;
      nextBtn.focus();
    };
    opts.forEach((o, n) => {
      const b = h('button', { type: 'button', class: 'fc-opt' }, h('span', { class: 'fc-ol' }, String(n + 1)), h('span', { class: 'fc-ot' }, o.gloss));
      b.addEventListener('click', () => pick(n));
      group.append(b);
    });
    under.append(group, nextBtn);
    onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const onControl = (e.target as HTMLElement).closest('a,button,input,select,textarea,summary');
      if (!picked && /^[1-4]$/.test(e.key)) { e.preventDefault(); pick(Number(e.key) - 1); }
      else if (picked && !onControl && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); next(); }
    };
  } else {
    const turn = h('button', { type: 'button', class: 'fc-btn primary' }, 'Turn over ', h('kbd', {}, 'Space'));
    front.append(h('div', { class: 'fc-front' }, h('span', { class: 'fc-kind flip' }, 'Do you know it?'), word, twinLine, turn));
    const no = h('button', { type: 'button', class: 'fc-btn' }, 'Not yet ', h('kbd', {}, 'J'));
    const yes = h('button', { type: 'button', class: 'fc-btn primary' }, 'I knew it ', h('kbd', {}, 'K'));
    back.append(h('div', { class: 'fc-judge' }, no, yes));
    let turned = false, judged = false;
    // Focus goes to the back itself, not a button, so a second Space cannot answer by mistake.
    back.setAttribute('tabindex', '-1');
    back.setAttribute('aria-label', 'Back of the card');
    const doTurn = () => { if (turned) return; turned = true; flip(); say(`It means ${c.gloss}.`); back.focus({ preventScroll: true }); };
    const judge = (knew: boolean) => { if (!turned || judged) return; judged = true; answer(k, knew); next(); };
    turn.addEventListener('click', doTurn);
    no.addEventListener('click', () => judge(false));
    yes.addEventListener('click', () => judge(true));
    onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const onButton = (e.target as HTMLElement).closest('button');
      if (!turned && e.key === ' ' && !onButton) { e.preventDefault(); doTurn(); }
      else if (turned && (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft')) { e.preventDefault(); judge(false); }
      else if (turned && (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight')) { e.preventDefault(); judge(true); }
    };
  }
  document.addEventListener('keydown', onKey);
  root.replaceChildren(top(), h('div', { class: 'fc-scene' }, card), under);
  if (saveFailed) root.prepend(h('p', { class: 'fc-status', role: 'status' }, NO_SAVE));
  (type === 'choice' ? under.querySelector('button') : front.querySelector('button'))?.focus({ preventScroll: true });
}

function done() {
  const k = known(state.cards, counts);
  const items: HTMLElement[] = [];
  if (tally.seen) {
    items.push(h('li', {}, `You went over ${plural(tally.seen, 'word')}. ${tally.up} moved up${tally.back ? `, ${tally.back} come back in 10 minutes` : ''}.`));
    if (tally.fresh) items.push(h('li', {}, `${plural(tally.fresh, 'new word')} started.`));
  } else items.push(h('li', {}, only ? `Nothing in Set ${only} is due right now.` : 'Nothing is due right now.'));
  if (notLoaded) items.push(h('li', {}, `${plural(notLoaded, 'word')} did not load. Reload the page to go over ${notLoaded === 1 ? 'it' : 'them'}.`));
  const acts = h('div', { class: 'fc-acts' }, h('a', { class: 'fc-btn primary', href: '/flashcards/' }, 'Back to Flashcards'));
  if (only) acts.append(h('a', { class: 'fc-btn', href: `/flashcards/set-${only}/` }, `Back to Set ${only}`));
  root.replaceChildren(h('div', { class: 'fc-done' },
    h('h1', { class: 'h1' }, 'Done for today'),
    h('ul', {}, ...items),
    k.words ? h('p', {}, `You know ${plural(k.words, 'word')}, about ${pct(k.share)} of the Quran’s words.`) : null,
    acts));
  if (saveFailed) root.prepend(h('p', { class: 'fc-status', role: 'status' }, NO_SAVE));
  (root.querySelector('h1') as HTMLElement).setAttribute('tabindex', '-1');
  (root.querySelector('h1') as HTMLElement).focus();
}

async function start() {
  // Finder words saved since the last visit to /flashcards/ join here too (the finder list is only read).
  const before = saveFailed ? state : store.read();
  const moved = store.migrate(before, readFinderWords(), setKeys);
  if (moved.state !== before) { state = moved.state; save(); }
  if (startN > 1) { state = { ...state, cards: startAt(state.cards, sets, startN, Date.now()), startedAt: state.startedAt ?? Date.now() }; save(); }
  const now = Date.now();
  const all = session(state.cards, sets, now, { only });
  const s = mineOnly ? { due: [], fresh: [] } : all;
  current = only ?? all.set ?? sets.length;
  const mine = only ? [] : Object.entries(state.myWords).filter(([, c]) => c.due <= now);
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
  queue = wanted.filter(k => cards.has(k));
  notLoaded = wanted.length - queue.length;
  if (notLoaded && !queue.length) throw new Error('no card loaded');
  i = 0;
  show();
}

// A held-down Enter or Space would click the next card's first button as soon as it appears.
document.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }, true);

start().catch(() => {
  root.replaceChildren(h('p', { class: 'fc-status', role: 'alert' }, 'The cards did not load. Check your connection and reload the page.'));
});
