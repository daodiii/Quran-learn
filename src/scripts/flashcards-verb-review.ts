// src/scripts/flashcards-verb-review.ts
// /flashcards/verbs/review/: today's verb forms, one at a time: who is doing it, and when? Every wrong choice is another
// form of the same verb. A new form is shown first, with how it is built. The study view itself (the order, the keys,
// the bar) is in flashcards-review-shell.ts.

import * as store from '../lib/flashcards-verb-store';
import { cardType, startAt, learning } from '../lib/flashcards-schedule';
import { reorder } from '../lib/flashcards-sitting';
import { apart, verbChoices, whenWho, wordHtml, type Choice, type Part } from '../lib/flashcards-verb-text';
import { h, ar, setsData, pct, plural, weekSection } from './flashcards-common';
import { ayahLine, facts, lessonLink, wentOver, secondTryTitle, keeper, review, run, seedOf, type Ayah, type Face, type Tally } from './flashcards-review-shell';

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
  // Behind one tap: the back is long, and what the learner needs first is above it.
  return h('details', { class: 'sv-more' },
    h('summary', {}, 'Other forms of this verb ', h('small', {}, `${c.family.length - 1} more`)), table, about ? h('p', { class: 'fc-note' }, about) : null);
}

/** The back of a card. The form stays beside its meaning, except when it is already above it (a new form). */
function details(c: Card, withWord = true): HTMLElement {
  return h('div', { class: 'fc-det fc-vdet' },
    h('div', { class: 'fc-vtop' },
      h('div', {}, h('p', { class: 'fc-det-m' }, c.en), h('p', { class: 'fc-det-tr' }, h('i', {}, c.tr), ` · ${plural(c.count, 'time')} in the Quran`)),
      withWord && word(c.parts)),
    h('section', {}, h('h3', {}, 'How it is built'),
      h('ul', { class: 'fc-built', dir: 'rtl' }, ...c.parts.map((p, i) => h('li', {},
        ar(boxed(c.parts, i), `p-${p.role}`),
        h('small', { lang: 'en', dir: 'ltr' }, c.built[i])))),
      c.note && note(c.note)),
    ayahLine(c.ayah),
    c.family.length > 1 && family(c),
    facts(c, 'The verb in the Quran', plural(c.verbCount, 'time')));
}

function face(k: string, attempt: number): Face {
  const c = cards.get(k)!, type = cardType(kept.state.cards[k]?.box ?? 1, false) === 'choice' ? 'choice' : 'flip';
  const four = type === 'choice' ? verbChoices({ k, en: c.en }, c.pool, seedOf(k)).map(o => ({ text: o.en, right: o.k === k })) : [];
  return {
    type, back: details(c), means: c.en,
    front: [h('span', { class: `fc-kind ${type}` }, `${attempt ? 'Again · ' : ''}Verbs · Set ${setOf.get(k)}`), word(c.parts, 'p', 'fc-word'), ayahLine(c.ayah, true),
      h('p', { class: 'fc-q' }, 'Who is doing it, and when?')],
    options: reorder(four, o => o.right, attempt, seedOf(k)), // a form that comes back has the same four answers in a new order
  };
}
const meet = (k: string) => { const c = cards.get(k)!; return { word: word(c.parts, 'p', 'fc-word'), back: details(c, false), means: c.en }; };

function record(k: string, knew: boolean) {
  const s = store.record(kept.latest(), k, knew, Date.now());
  kept.set(s.startedAt == null ? { ...s, startedAt: Date.now() } : s);
}

let asked: string[] = []; // today's forms, for the lesson link at the end

function done(t: Tally): HTMLElement {
  const mine = kept.state.cards, k = store.knownForms(mine, counts, data.total), busy = learning(mine);
  const lesson = t.words ? lessonLink(asked.map(x => cards.get(x)?.lessons ?? [])) : null;
  return h('div', { class: 'fc-done sv-end' },
    h('h1', { class: 'h1' }, 'Done for today'),
    h('p', {}, t.words ? wentOver(t, 'verb form') : only ? `Nothing in verb Set ${only} is due right now.` : 'No verb forms are due right now.'),
    notLoaded ? h('p', {}, `${plural(notLoaded, 'verb form')} did not load. Reload the page to go over ${notLoaded === 1 ? 'it' : 'them'}.`) : null,
    t.again.length ? h('section', {}, h('h2', {}, secondTryTitle(t.again.length)),
      h('ul', { class: 'sv-list' }, ...t.again.map(x => cards.get(x)!).map(c => h('li', {}, word(c.parts), h('b', {}, c.en), h('small', {}, h('i', {}, c.tr)))))) : null,
    Object.keys(mine).length ? weekSection(mine, Date.now(), { title: 'What comes next', what: 'Forms' }) : null,
    k.forms || busy ? h('p', {},
      k.forms ? `You know ${plural(k.forms, 'verb form')}. ${k.forms === 1 ? 'It makes' : 'They make'} up about ${pct(k.share)} of the verbs in the Quran. ` : '',
      busy ? `${k.forms ? `${busy.toLocaleString('en-US')} more` : plural(busy, 'verb form')} ${busy === 1 ? 'is' : 'are'} being learned. ` : '',
      'A form counts as known after three right answers spread over four days.') : null,
    lesson ? h('p', {}, 'A lesson that uses today’s forms: ', lesson) : null,
    h('div', { class: 'fc-acts' }, h('a', { class: 'fc-btn primary', href: '/flashcards/verbs/' }, 'Back to Verbs'),
      only ? h('a', { class: 'fc-btn', href: `/flashcards/verbs/set-${only}/` }, `Back to Set ${only}`) : h('a', { class: 'fc-btn', href: '/flashcards/' }, 'Go to Words')));
}

const up = only ? { href: `/flashcards/verbs/set-${only}/`, text: `Verb Set ${only}` } : { href: '/flashcards/verbs/', text: 'Verbs' };

run(up, async () => {
  if (startN > 1) kept.set({ ...kept.state, cards: startAt(kept.state.cards, sets, startN, Date.now()), startedAt: kept.state.startedAt ?? Date.now() });
  const s = store.verbSession(kept.state.cards, sets, Date.now(), { only });
  // A saved form that is in no set (none today) has no card, so it is left out rather than counted as not loaded.
  const wanted = [...s.due, ...s.fresh].filter(k => setOf.has(k));
  // Only the files of today's cards. One that does not load leaves its forms for next time; the rest still run.
  await Promise.all([...new Set(wanted.map(k => setOf.get(k)!))].map(async n => {
    const list: Card[] = await fetch(`/data/flashcards/verbs/set-${n}.json`).then(async r => (r.ok ? (await r.json()).cards : [])).catch(() => []);
    for (const c of list) cards.set(c.k, c);
  }));
  asked = wanted.filter(k => cards.has(k));
  notLoaded = wanted.length - asked.length;
  if (notLoaded && !asked.length) throw new Error('no card loaded');
  const here = (k: string) => setOf.has(k) && cards.has(k);
  review({ up, optionsLabel: 'Pick who and when', noun: ['form', 'forms'], face, meet, record, notice: kept.notice, done },
    s.due.filter(here), s.fresh.filter(here));
});
