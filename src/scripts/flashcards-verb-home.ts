// src/scripts/flashcards-verb-home.ts
// /flashcards/verbs/: fills today's review, the forms the learner knows, the who-and-when table and the set tiles from
// progress saved on this device. A first visit keeps the page as built. A learner who has started also sees the week ahead.

import * as store from '../lib/flashcards-verb-store';
import * as words from '../lib/flashcards-store';
import { KNOWN_BOX, startAt, learning, answeredToday, begunToday, missed, nextReview } from '../lib/flashcards-schedule';
import { whenWho } from '../lib/flashcards-verb-text';
import { h, setsData, setProgress, canSave, pct, plural, todayKids, weekSection, NO_SAVE } from './flashcards-common';

const { data, sets, counts } = setsData();
const now = Date.now(), saving = canSave();
let state = store.read();
const ses = store.verbSession(state.cards, sets, now);
const started = Object.keys(state.cards).length > 0;
const today = document.getElementById('today')!;

function paint() {
  const k = store.knownForms(state.cards, counts, data.total), known = document.getElementById('known')!, busy = learning(state.cards);
  if (k.forms) known.replaceChildren('You know ', h('b', {}, plural(k.forms, 'verb form')), `. ${k.forms === 1 ? 'It makes' : 'They make'} up about `, h('b', {}, pct(k.share)), ' of the verbs in the Quran.',
    busy ? ` ${busy.toLocaleString('en-US')} more ${busy === 1 ? 'is' : 'are'} being learned.` : '');
  else if (busy) known.replaceChildren(h('b', {}, plural(busy, 'verb form')), ` ${busy === 1 ? 'is' : 'are'} being learned. A form counts as known after three right answers spread over four days.`);
  known.hidden = !k.forms && !busy;
  document.querySelectorAll<HTMLElement>('.fc-map [data-form]').forEach(td => {
    const list = sets.flat().filter(x => whenWho(x).join('|') === td.dataset.form);
    const got = list.filter(x => (state.cards[x]?.box ?? 0) >= KNOWN_BOX).length;
    td.classList.toggle('full', got === list.length);
    td.style.setProperty('--k', `${(got / list.length) * 100}%`);
    td.querySelector('small')!.textContent = `${got} of ${list.length}`;
  });
  sets.forEach((s, i) => {
    const p = setProgress(state.cards, s), tile = document.querySelector<HTMLElement>(`.fc-tiles [data-set="${i + 1}"]`)!;
    tile.className = p.state;
    tile.style.setProperty('--k', `${(p.known / s.length) * 100}%`);
    tile.querySelector('small')!.textContent =
      p.state === 'done' ? 'Done' : p.known ? `${p.known} of ${s.length} known` : p.started ? 'Started' : 'Not started';
    if (started && i + 1 === ses.set) tile.setAttribute('aria-current', 'step');
  });
}

function renderToday() {
  const hint = document.getElementById('when-to-start')!;
  // The word deck is only read, to drop the hint once every verb of verb Set 1 has been met there.
  const met = words.read().cards;
  hint.hidden = started || sets[0].every(k => met[k.split('|').slice(0, 2).join('|')]);
  if (!started) return; // first visit: the built page is already right
  // A saved form that is in no set (none today) has no card: it is left out of every count here.
  const mine = Object.fromEntries(Object.entries(state.cards).filter(([k]) => k in counts));
  const due = ses.due.filter(k => k in counts).length, fresh = ses.fresh.length;
  const parts = [due ? `${due} to go over` : '', fresh ? `${fresh} new from Set ${ses.set}` : ''].filter(Boolean);
  today.replaceChildren(...todayKids(
    { due, fresh, missed: missed(mine), answered: answeredToday(mine, now), begun: ses.set ? begunToday(mine, sets[ses.set - 1], now) : 0,
      next: nextReview(mine, now), set: ses.set }, now,
    { one: 'verb form', line: parts.join(', then '), review: '/flashcards/verbs/review/', setHref: `/flashcards/verbs/set-${ses.set}/` }));
  document.querySelector('.fc-week')?.remove();
  today.after(weekSection(mine, now, { title: 'The week ahead', what: 'Forms' }));
}

// "Start at Set N": Sets 1…N−1 go into light review, new forms come from Set N.
document.getElementById('start-at')!.addEventListener('submit', (e) => {
  e.preventDefault();
  const n = Number((document.getElementById('start-set') as HTMLSelectElement).value);
  if (saving) state = store.read(); // what is saved now, in case another tab moved on
  store.write({ ...state, cards: startAt(state.cards, sets, n, Date.now()), startedAt: state.startedAt ?? Date.now() });
  location.href = `/flashcards/verbs/review/?start=${n}`; // the review page seeds it again if saving failed
});

paint();
renderToday();
if (!saving) today.append(h('p', { class: 'fc-nosave', role: 'status' }, NO_SAVE));

// Back from a review, the browser may show this page as it kept it in memory, with the numbers from before the review.
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });
