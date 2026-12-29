// src/scripts/flashcards-home.ts
// /flashcards/: fills the Today block and opens the learner's stage, and colours the Quran bar and the set tiles from
// progress saved on this device. A first visit keeps the page as built (Start Set 1 first, and "Start at" for learners
// from another device). A learner who has started sees the bar first, then today, then the week ahead.

import * as store from '../lib/flashcards-store';
import { KNOWN_BOX, session, startAt, known, learning, isDue, answeredToday, begunToday, missed, nextReview } from '../lib/flashcards-schedule';
import { readList as readFinderWords } from '../lib/finder-saved';
import { cardKeyForFinder } from '../lib/flashcards-keys';
import { STAGES, stageOf } from '../lib/flashcards-stages';
import { h, real, setsData, setProgress, canSave, pct, plural, todayKids, weekSection, NO_SAVE } from './flashcards-common';

const { sets, counts, setKeys } = setsData();
const saving = canSave();
let state = store.read();

// Words saved in the finder join flashcards (set words join the sets, others My words). The finder list itself
// is only read, never changed, and its own review keeps working.
const finderWords = readFinderWords();
const moved = store.migrate(state, finderWords, setKeys);
if (moved.state !== state) { state = moved.state; store.write(state); }
const now = Date.now();
const today = document.getElementById('today')!;

const ses = session(state.cards, sets, now);
const started = Object.keys(state.cards).length > 0 || Object.keys(state.myWords).length > 0;
const currentSet = ses.set ?? sets.length; // the set new words come from

const tabs = [...document.querySelectorAll<HTMLElement>('.fc-tabs [role="tab"]')];
function openStage(n: number, focus = false) {
  tabs.forEach(t => {
    const on = Number(t.dataset.stage) === n;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(`stage-${t.dataset.stage}`)!.classList.toggle('on', on);
    if (on && focus) t.focus();
  });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openStage(i + 1));
  t.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // Alt+Left is the browser's Back
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    openStage(((to + tabs.length) % tabs.length) + 1, true);
  });
});

/**
 * How far a stage's part of the bar is filled, in % of that part: the words known, then the words being learned.
 * Both are counted as a share of the stage's words. (The one place to change if the bar should fill by the share of
 * the Quran's words those words make up.)
 */
const fill = (known: number, busy: number, words: number) => ({ k: (known / words) * 100, l: (busy / words) * 100 });

function paint() {
  const progress = sets.map(s => setProgress(state.cards, s));
  const busyIn = sets.map(s => s.filter(k => state.cards[k] && state.cards[k].box < KNOWN_BOX).length);
  progress.forEach((p, i) => {
    const size = sets[i].length;
    const tile = document.querySelector<HTMLElement>(`.fc-tiles [data-set="${i + 1}"]`)!;
    tile.className = p.state;
    tile.style.setProperty('--k', `${(p.known / size) * 100}%`);
    tile.querySelector('small')!.textContent =
      p.state === 'done' ? 'Done' : p.known ? `${p.known} of ${size} known` : p.started ? 'Started' : 'Not started';
    if (started && i + 1 === currentSet && p.state !== 'done') tile.setAttribute('aria-current', 'step');
  });
  const strip = document.getElementById('strip')!;
  const here = stageOf(currentSet).n;
  const said = STAGES.map(st => {
    const words = sets.slice(st.from - 1, st.to).reduce((t, s) => t + s.length, 0);
    const got = progress.slice(st.from - 1, st.to).reduce((t, p) => t + p.known, 0);
    const busy = busyIn.slice(st.from - 1, st.to).reduce((t, n) => t + n, 0);
    const done = got === words;
    const part = strip.querySelector<HTMLElement>(`[data-stage="${st.n}"]`)!;
    const f = fill(got, busy, words);
    part.className = done ? 'done lit' : st.n === here ? 'now' : 'next';
    if ((got || busy) && !done) part.classList.add('part');
    if (f.k + f.l <= 50) part.classList.add('far'); // room after the fill: the label goes there, not on top of it
    part.style.setProperty('--k', `${f.k}%`);
    part.style.setProperty('--l', `${f.l}%`);
    const tab = tabs[st.n - 1];
    tab.classList.toggle('done', done);
    tab.querySelector('small')!.textContent = done ? 'Done' : `${got} / ${words}`;
    return `Stage ${st.n}: ${got} of ${words} words known${busy ? `, ${busy} being learned` : ''}`;
  });
  if (started) strip.setAttribute('aria-label', `Six stages. ${said.join('. ')}.`);
  openStage(here);
  const k = known(state.cards, counts), busy = learning(state.cards), line = document.getElementById('meter-h')!;
  document.getElementById('lg-learning')!.hidden = !busy;
  if (k.words) line.replaceChildren(...real([
    'You know ', h('b', {}, plural(k.words, 'word')), ', about ', h('b', {}, pct(k.share)), ' of the Quran’s words.',
    busy ? h('span', {}, ` ${busy.toLocaleString('en-US')} more ${busy === 1 ? 'is' : 'are'} being learned.`) : null]));
  else if (busy) line.replaceChildren(h('b', {}, plural(busy, 'word')), ` ${busy === 1 ? 'is' : 'are'} being learned.`,
    h('span', {}, ' A word counts as known after three right answers spread over four days.'));
}

function renderToday() {
  if (!started) return; // first visit: the built page is already right
  const s = ses, all = { ...state.cards, ...state.myWords };
  const mineDue = Object.values(state.myWords).filter(c => isDue(c, now)).length;
  const due = s.due.length + mineDue, fresh = s.fresh.length;
  const parts: string[] = [];
  if (due) parts.push(`${plural(due, 'word')} to go over`);
  if (fresh) parts.push(`${plural(fresh, 'new word')} from Set ${s.set}`);
  today.replaceChildren(...todayKids(
    { due, fresh, missed: missed(all), answered: answeredToday(all, now), begun: s.set ? begunToday(all, sets[s.set - 1], now) : 0,
      next: nextReview(all, now), set: s.set }, now,
    { one: 'word', line: parts.join(', then '), review: '/flashcards/review/', setHref: `/flashcards/set-${s.set}/` }));
  if (mineDue) today.append(h('p', { class: 'fc-mine' }, `${plural(mineDue, 'word')} from your word finder list ${mineDue === 1 ? 'is' : 'are'} in today’s review.`));
  // Home for a learner who has started: the bar first, then today, then the week ahead.
  const meter = document.getElementById('meter')!;
  if (meter.nextElementSibling !== today) today.before(meter);
  document.querySelector('.fc-week')?.remove();
  today.after(weekSection(all, now, { title: 'The week ahead', what: 'Words' }));
}

// "Start at Set N": Sets 1…N−1 go into light review, new words come from Set N.
document.getElementById('start-at')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const n = Number((document.getElementById('start-set') as HTMLSelectElement).value);
  if (saving) state = store.read(); // what is saved now, in case another tab moved on
  state = { ...state, cards: startAt(state.cards, sets, n, Date.now()), startedAt: state.startedAt ?? Date.now() };
  store.write(state);
  location.href = `/flashcards/review/?start=${n}`; // the review page seeds it again if saving failed
});

function renderMine() {
  const box = document.getElementById('mine')!;
  const mine = Object.keys(state.myWords).length;
  const inSets = new Set(finderWords.map(w => cardKeyForFinder(w.k)).filter((k): k is string => !!k && setKeys.has(k))).size;
  if (!mine && !inSets && !moved.unmapped.length) return;
  const due = Object.values(state.myWords).filter(c => isDue(c, now)).length;
  const kids: (Node | string)[] = [h('h2', {}, 'My words')];
  if (mine) kids.push(h('p', {}, `${plural(mine, 'word')} you saved in the word finder. ${due ? `${due} due now.` : 'None due now.'}`),
    due ? h('a', { class: 'fc-btn', href: '/flashcards/review/?deck=mine' }, 'Go over My words') : '');
  if (inSets) kids.push(h('p', {}, `${plural(inSets, 'word')} you saved ${inSets === 1 ? 'is' : 'are'} in Sets 1 to ${sets.length}, so ${inSets === 1 ? 'it comes' : 'they come'} up in your set review.`));
  if (moved.unmapped.length) kids.push(h('p', {}, `${plural(moved.unmapped.length, 'saved item')} (phrases or word endings) ${moved.unmapped.length === 1 ? 'stays' : 'stay'} in `, h('a', { href: '/resources/find/#mine' }, 'the word finder'), '.'));
  box.replaceChildren(...kids);
  box.hidden = false;
}

paint();
renderToday();
renderMine();
if (!saving) today.append(h('p', { class: 'fc-nosave', role: 'status' }, NO_SAVE));

// Back from a review, the browser may show this page as it kept it in memory, with the numbers from before the review.
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
