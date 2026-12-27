// src/scripts/flashcards-verb-review.ts
// /flashcards/verbs/review/: today's verb forms, one at a time: who is doing it, and when? Every wrong choice is another
// form of the same verb. The card itself (turning, keys, judging) is in flashcards-review-shell.ts.

import * as store from '../lib/flashcards-verb-store';
import { cardType, startAt } from '../lib/flashcards-schedule';
import { apart, verbChoices, whenWho, wordHtml, type Choice, type Part } from '../lib/flashcards-verb-text';
import { h, ar, setsData, pct, plural } from './flashcards-common';
import { ayahLine, facts, keeper, review, run, seedOf, type Ayah, type Face, type Tally } from './flashcards-review-shell';

interface Row { k: string; ar: string; en: string; count: number; parts?: Part[] }
interface Card extends Row {
  tr: string; root: string | null; lessons: string[]; parts: Part[]; built: string[]; family: Row[]; forms: number; verbCount: number;
  pool: Choice[]; note: string | null; ayah: Ayah;
}

const { data, sets, counts } = setsData();
const setOf = new Map(sets.flatMap((s, i) => s.map(k => [k, i + 1] as const)));
const params = new URLSearchParams(location.search);
const only = Number(params.get('set')) || undefined;
const startN = Number(params.get('start')) || 0;
const kept = keeper(store);
const cards = new Map<string, Card>();
let notLoaded = 0; // forms due today whose file did not load
const fmt = (n: number) => n.toLocaleString('en-US');

/** The form with its front letter, ending and joined words marked. */
function word(parts: Part[], tag = 'span', cls = ''): HTMLElement {
  const el = h(tag, { class: `ar ${cls}`.trim(), lang: 'ar', dir: 'rtl' });
  el.innerHTML = wordHtml(parts);
  return el;
}

// In its box a part shows on which side it joins the verb: يَـ in front, ـُونَ at the end (not after a letter that never joins).
function boxed(parts: Part[], i: number): string {
  const p = parts[i], before = parts[i - 1]?.ar ?? '';
  if (p.role === 'front') return /[أإآ]/.test(p.ar) ? p.ar : `${p.ar}ـ`;
  if (p.role === 'end' || (p.role === 'attached' && i > 0)) return (/[اأإآدذرزوىٰ][\u064B-\u0652\u0670]*$/.test(before) ? '' : 'ـ') + p.ar;
  return p.ar;
}

/** A note is English with some Arabic in it; each Arabic run gets the Quran font and its own direction. */
const note = (text: string) => h('p', { class: 'fc-note' }, ...text.split(/([\u0600-\u06FF]+)/).map(s =>
  /[\u0600-\u06FF]/.test(s) ? h('bdi', { class: 'ar', lang: 'ar' }, s) : s));

const GROUPS: [string, string][] = [['Past', 'PERF'], ['Present, and what will be', 'IMPF'], ['Command', 'IMPV'], ['Done to someone', 'PASS']];
function family(c: Card): HTMLElement {
  const table = h('table', { class: 'fc-fam', 'aria-label': 'Other forms of this verb, with how often each is used' });
  for (const [title, when] of GROUPS) {
    const rows = c.family.filter(r => { const w = whenWho(r.k)[0]; return (w.endsWith('.PASS') ? 'PASS' : w) === when; });
    if (!rows.length) continue;
    table.append(h('tbody', {}, h('tr', {}, h('th', { colspan: '3', scope: 'rowgroup' }, title)), ...rows.map(r => {
      const form = ar('', apart(r.ar) ? 'fc-apart' : '');
      if (r.parts) r.parts.forEach(p => form.append(p.role === 'attached' ? h('span', { class: 'p-attached' }, p.ar) : p.ar));
      else form.append(r.ar);
      return h('tr', r.k === c.k ? { class: 'me' } : {},
        h('td', {}, r.en, r.k === c.k && h('span', { class: 'vh' }, ' (this card)')), h('td', {}, `${fmt(r.count)}×`), h('td', {}, form));
    })));
  }
  const shown = c.family.reduce((t, r) => t + r.count, 0);
  const all = c.family.length === c.forms;
  const about = [!all && `These ${c.family.length} make up ${fmt(shown)} of its ${fmt(c.verbCount)} uses. It has ${c.forms} forms in all.`,
    c.family.some(r => r.parts) && 'Underlined letters are a joined word, such as “and” or “you”.'].filter(Boolean).join(' ');
  return h('section', {}, h('h3', {}, 'Other forms of this verb'), table, about ? h('p', { class: 'fc-note' }, about) : null);
}

function details(c: Card): HTMLElement {
  return h('div', { class: 'fc-det fc-vdet' },
    h('div', { class: 'fc-vtop' },
      h('div', {}, h('p', { class: 'fc-det-m' }, c.en), h('p', { class: 'fc-det-tr' }, h('i', {}, c.tr), ` · ${plural(c.count, 'time')} in the Quran`)),
      word(c.parts)),
    h('section', {}, h('h3', {}, 'How it is built'),
      h('ul', { class: 'fc-built', dir: 'rtl' }, ...c.parts.map((p, i) => h('li', {},
        ar(boxed(c.parts, i), `p-${p.role}`),
        h('small', { lang: 'en', dir: 'ltr' }, c.built[i])))),
      c.note && note(c.note)),
    ayahLine(c.ayah),
    c.family.length > 1 && family(c),
    facts(c, 'The verb in the Quran', plural(c.verbCount, 'time')));
}

function face(k: string): Face {
  const c = cards.get(k)!, type = cardType(kept.state.cards[k]?.box ?? 1, false) === 'choice' ? 'choice' : 'flip';
  return {
    type, back: details(c), means: c.en,
    front: [h('span', { class: `fc-kind ${type}` }, `Verbs · Set ${setOf.get(k)}`), word(c.parts, 'p', 'fc-word'), ayahLine(c.ayah, true),
      h('p', { class: 'fc-q' }, 'Who is doing it, and when?')],
    options: type === 'choice' ? verbChoices({ k, en: c.en }, c.pool, seedOf(k)).map(o => ({ text: o.en, right: o.k === k })) : [],
  };
}

function record(k: string, knew: boolean) {
  const s = store.record(kept.latest(), k, knew, Date.now());
  kept.set(s.startedAt == null ? { ...s, startedAt: Date.now() } : s);
}

function done(tally: Tally): HTMLElement {
  const k = store.knownForms(kept.state.cards, counts, data.total);
  const items: HTMLElement[] = [];
  if (tally.seen) {
    items.push(h('li', {}, `You went over ${plural(tally.seen, 'verb form')}. ${tally.up} moved up${tally.back ? `, ${tally.back} come back in 10 minutes` : ''}.`));
    if (tally.fresh) items.push(h('li', {}, `${plural(tally.fresh, 'new verb form')} started.`));
  } else items.push(h('li', {}, only ? `Nothing in verb Set ${only} is due right now.` : 'No verb forms are due right now.'));
  if (notLoaded) items.push(h('li', {}, `${plural(notLoaded, 'verb form')} did not load. Reload the page to go over ${notLoaded === 1 ? 'it' : 'them'}.`));
  return h('div', { class: 'fc-done' },
    h('h1', { class: 'h1' }, 'Done for today'),
    h('ul', {}, ...items),
    k.forms ? h('p', {}, `You know ${plural(k.forms, 'verb form')}. ${k.forms === 1 ? 'It makes' : 'They make'} up about ${pct(k.share)} of the verbs in the Quran.`) : null,
    h('div', { class: 'fc-acts' }, h('a', { class: 'fc-btn primary', href: '/flashcards/verbs/' }, 'Back to Verbs'),
      only ? h('a', { class: 'fc-btn', href: `/flashcards/verbs/set-${only}/` }, `Back to Set ${only}`) : h('a', { class: 'fc-btn', href: '/flashcards/' }, 'Go to Words')));
}

run(async () => {
  if (startN > 1) kept.set({ ...kept.state, cards: startAt(kept.state.cards, sets, startN, Date.now()), startedAt: kept.state.startedAt ?? Date.now() });
  const s = store.verbSession(kept.state.cards, sets, Date.now(), { only });
  // A saved form that is in no set (none today) has no card, so it is left out rather than counted as not loaded.
  const wanted = [...s.due, ...s.fresh].filter(k => setOf.has(k));
  // Only the files of today's cards. One that does not load leaves its forms for next time; the rest still run.
  await Promise.all([...new Set(wanted.map(k => setOf.get(k)!))].map(async n => {
    const list: Card[] = await fetch(`/data/flashcards/verbs/set-${n}.json`).then(async r => (r.ok ? (await r.json()).cards : [])).catch(() => []);
    for (const c of list) cards.set(c.k, c);
  }));
  const queue = wanted.filter(k => cards.has(k));
  notLoaded = wanted.length - queue.length;
  if (notLoaded && !queue.length) throw new Error('no card loaded');
  review({
    up: only ? { href: `/flashcards/verbs/set-${only}/`, text: `Verb Set ${only}` } : { href: '/flashcards/verbs/', text: 'Verbs' },
    optionsLabel: 'Pick who and when', longBack: true, face, box: k => kept.state.cards[k]?.box, record, notice: kept.notice, done,
  }, queue);
});
