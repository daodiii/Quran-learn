// src/scripts/flashcards-review-shell.ts
// The study view that the word review and the verb review share (docs/redesign/mockups/flashcards/flow.html): a way back,
// how many words are left, one card, and one bar at the bottom for the next step. The order of a sitting (new words are
// met first, a missed word comes back) is in src/lib/flashcards-sitting.ts; a deck gives the faces and the last screen.
// Keys: Space moves on or turns the card, 1–4 pick, J or ← "Not yet", K or → "I knew it".

import { ayahAudioUrl, parseAyahRef } from '../lib/ayah-ref';
import { start, next, current, toGo, tally, type Step, type Tally } from '../lib/flashcards-sitting';
import { h, ar, icon, svg, canSave, plural, NO_SAVE, type Kid } from './flashcards-common';

export { icon, svg };
export type { Tally };

export const root = document.getElementById('review')!;
const bar = document.getElementById('bar')!;
export const say = (text: string) => { const s = document.getElementById('say')!; s.textContent = ''; s.textContent = text; };

/** The same card gives the same choices all day, and other ones tomorrow. */
export const seedOf = (k: string) => [...`${k}|${new Date().toDateString()}`].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) | 0, 7);

/** Progress in memory and on the device. When the browser will not save, the review goes on and says so once. */
export function keeper<S>(store: { read(): S; write(s: S): boolean }) {
  let state = store.read(), failed = !canSave();
  const notice = () => { if (!root.querySelector('.fc-status')) root.prepend(h('p', { class: 'fc-status', role: 'status' }, NO_SAVE)); };
  return {
    get state() { return state; },
    get failed() { return failed; },
    /** What is saved now, so another open tab's answers are not overwritten. */
    latest() { if (!failed) state = store.read(); return state; },
    set(next: S) {
      state = next;
      if (store.write(state) || failed) return;
      failed = true; notice();
    },
    notice() { if (failed) notice(); },
  };
}

export interface Ayah { ref: string; at: number; from: number; to: number; len: number; words: string[]; en?: string[] | null }
// The example ayah. On the back every word has its meaning under it; on a front the meanings would give the answer away.
export function ayahLine(a: Ayah | undefined, onFront = false): HTMLElement | null {
  if (!a) return null;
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

const lessonTitles: Record<string, string> = JSON.parse(document.getElementById('fc-lessons')!.textContent!);
/** The line of facts at the bottom of a back: the root, how often, and the lessons that teach it. */
export function facts(c: { root: string | null; lessons: string[] }, countLabel: string, count: string): HTMLElement {
  const dl = h('dl', { class: 'fc-facts' });
  if (c.root) dl.append(h('div', {}, h('dt', {}, 'Root'), h('dd', {}, h('a', { href: `/resources/find/#root=${encodeURIComponent(c.root)}` }, ar(c.root, 'fc-root')))));
  dl.append(h('div', {}, h('dt', {}, countLabel), h('dd', {}, count)));
  const ls = c.lessons.filter(l => lessonTitles[l]);
  if (ls.length) {
    const dd = h('dd', {});
    ls.slice(0, 3).forEach((l, i) => { if (i) dd.append(', '); dd.append(h('a', { href: `/learn/${l}/` }, lessonTitles[l])); });
    if (ls.length > 3) dd.append(` and ${ls.length - 3} more`);
    dl.append(h('div', {}, h('dt', {}, 'In lessons'), dd));
  }
  return dl;
}
/** The lesson that most of these cards name (the first one named when several tie), as a link. */
export function lessonLink(lessons: string[][]): HTMLElement | null {
  const n = new Map<string, number>();
  for (const l of lessons.flat()) if (lessonTitles[l]) n.set(l, (n.get(l) ?? 0) + 1);
  const best = [...n].reduce<[string, number] | null>((m, e) => (!m || e[1] > m[1] ? e : m), null);
  return best && h('a', { href: `/learn/${best[0]}/` }, lessonTitles[best[0]]);
}

/** "You went over 24 words: 14 from before and 10 new. 21 moved up. 3 needed a second try and were right in the end." */
export function wentOver(t: Tally, one: string, many = `${one}s`): string {
  const head = t.fresh && t.before ? `You went over ${plural(t.words, one, many)}: ${t.before} from before and ${t.fresh} new.`
    : `You went over ${t.fresh ? plural(t.words, `new ${one}`, `new ${many}`) : plural(t.words, one, many)}.`;
  const again = t.again.length;
  return head + (t.up ? ` ${t.up} moved up.` : '') + (again ? ` ${again} needed a second try and ${again === 1 ? 'was' : 'were'} right in the end.` : '');
}
export const secondTryTitle = (n: number) => (n === 1 ? 'The one that needed a second try' : `The ${n} that needed a second try`);

export interface Face {
  type: 'choice' | 'flip';
  front: Kid[];                             // the label, the word, and for some cards its ayah or the question
  back: HTMLElement;
  means: string;                            // read out when the card turns: "Correct: he said."
  options: { text: string; right: boolean }[];   // choice cards only
}
export interface Deck {
  up: { href: string; text: string };       // the link back, above the card
  optionsLabel: string;
  noun: [one: string, many: string];        // "word", "words"
  /** `attempt` is 0 the first time a card is asked in this sitting, 1 when a missed card comes back, and so on. */
  face(k: string, attempt: number): Face;
  /** A new word, shown before its question: the word, and what its back shows. */
  meet(k: string): { word: Kid; back: HTMLElement; means: string };
  record(k: string, knew: boolean): void;
  notice(): void;
  done(tally: Tally): HTMLElement;
}

const face = (cls: string, ...kids: Kid[]) => h('div', { class: `fc-face ${cls}`, tabindex: '-1' }, ...kids);
const button = (text: string, key: string, cls = 'fc-btn primary') => h('button', { type: 'button', class: cls }, `${text} `, h('kbd', {}, key));
const upLink = (up: Deck['up']) => h('a', { href: up.href }, svg(icon.back), up.text);
const setBar = (...kids: Kid[]) => { (bar.firstElementChild as HTMLElement).replaceChildren(...kids.filter((k): k is Node | string => !!k)); bar.hidden = !kids.length; };

/** One sitting: `due` are words from before, `fresh` are new words (met five at a time before they are asked). */
export function review(deck: Deck, due: string[], fresh: string[]) {
  let s = start(due, fresh);
  let onKey: ((e: KeyboardEvent) => void) | null = null;
  const [one, many] = deck.noun;

  function top(): HTMLElement {
    const done = s.words ? ((s.words - toGo(s)) / s.words) * 100 : 0;
    return h('div', {},
      h('div', { class: 'sv-top' }, upLink(deck.up), h('span', {}, `${plural(toGo(s), one, many)} to go`)),
      h('div', { class: 'fc-prog', 'aria-hidden': 'true' }, h('i', { style: `--p:${done}%` })));
  }
  /** Draws one screen: the top row, the card, what is under it, and the bar. The page starts at its top. */
  function draw(card: HTMLElement, under: Kid, barKids: Kid[]) {
    root.replaceChildren(top(), card, ...(under ? [under] : []));
    setBar(...barKids);
    deck.notice();
    scrollTo({ top: 0, behavior: 'instant' });
  }
  const keys = (fn: (e: KeyboardEvent, onControl: boolean) => void) => {
    onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      fn(e, !!(e.target as HTMLElement).closest('a,button,input,select,textarea,summary'));
    };
    document.addEventListener('keydown', onKey);
  };

  function done() {
    root.replaceChildren(deck.done(tally(s)));
    setBar();
    deck.notice();
    scrollTo({ top: 0, behavior: 'instant' });
    const title = root.querySelector('h1') as HTMLElement;
    title.setAttribute('tabindex', '-1');
    title.focus();
  }

  function meet(step: Extract<Step, { kind: 'meet' }>) {
    const m = deck.meet(step.k);
    const go = button(step.n < step.of ? `Next ${one}` : 'Start the questions', 'Space');
    go.addEventListener('click', () => { s = next(s); show(); });
    draw(face('meet',
      h('div', { class: 'sv-meet' },
        h('div', { class: 'sv-front' }, h('span', { class: 'fc-kind new' }, `New ${one} · ${step.n} of ${step.of}`), m.word),
        m.back)), null, [go]);
    keys((e, onControl) => { if (!onControl && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); go.click(); } });
    say(`New ${one}, ${step.n} of ${step.of}. It means ${m.means}.`);
    go.focus({ preventScroll: true });
  }

  function ask(step: Extract<Step, { kind: 'ask' }>) {
    const k = step.k, f = deck.face(k, step.attempt);
    const front = face(`front sv-ask${f.type === 'flip' ? ' turn' : ''}`, h('div', { class: 'sv-front' }, ...f.front));
    /** The back takes the place of the front (and of the choices), and the count at the top is brought up to date. */
    const turn = (first: Kid, barKids: Kid[]) => {
      if (first) f.back.prepend(first);
      const back = face('back', f.back);
      back.setAttribute('aria-label', 'Back of the card');
      draw(back, null, barKids);
      return back;
    };

    if (f.type === 'choice') {
      const group = h('div', { class: 'fc-opts', role: 'group', 'aria-label': deck.optionsLabel });
      const nextBtn = button('Next card', 'Space');
      nextBtn.addEventListener('click', show);
      let picked = false;
      const pick = (n: number) => {
        if (picked || !f.options[n]) return;
        picked = true;
        const right = f.options[n].right;
        deck.record(k, right);
        s = next(s, right);
        turn(right
          ? h('p', { class: 'fc-res ok' }, svg(icon.tick), 'Correct')
          : h('p', { class: 'fc-res no' }, svg(icon.cross), `Not quite. You picked “${f.options[n].text}”.`),
        [right ? null : h('p', { class: 'sv-hint' }, `This ${one} comes back in a moment.`), nextBtn]);
        say(right ? `Correct: ${f.means}.` : `Not quite. It means ${f.means}. This ${one} comes back in a moment.`);
        nextBtn.focus({ preventScroll: true });
      };
      f.options.forEach((o, n) => {
        const b = h('button', { type: 'button', class: 'fc-opt' }, h('span', { class: 'fc-ol' }, String(n + 1)), h('span', { class: 'fc-ot' }, o.text));
        b.addEventListener('click', () => pick(n));
        group.append(b);
      });
      draw(front, group, []);
      keys((e, onControl) => {
        if (!picked && /^[1-4]$/.test(e.key)) { e.preventDefault(); pick(Number(e.key) - 1); }
        else if (picked && !onControl && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); show(); }
      });
      // Focus goes to the card, not to the first answer: a Space too many after "Start the questions" must not pick it.
      front.focus({ preventScroll: true });
    } else {
      const turnBtn = button('Turn over', 'Space');
      const no = button('Not yet', 'J', 'fc-btn'), yes = button('I knew it', 'K');
      let turned = false, judged = false;
      const doTurn = () => {
        if (turned) return;
        turned = true;
        // Focus goes to the back itself, not a button, so a second Space cannot answer by mistake.
        const back = turn(null, [h('div', { class: 'fc-judge' }, no, yes)]);
        say(`It means ${f.means}.`);
        back.focus({ preventScroll: true });
      };
      const judge = (knew: boolean) => { if (!turned || judged) return; judged = true; deck.record(k, knew); s = next(s, knew); show(); };
      turnBtn.addEventListener('click', doTurn);
      front.addEventListener('click', doTurn); // a tap anywhere on the card turns it
      no.addEventListener('click', () => judge(false));
      yes.addEventListener('click', () => judge(true));
      draw(front, null, [turnBtn]);
      keys((e) => {
        const onButton = !!(e.target as HTMLElement).closest('button');
        if (!turned && e.key === ' ' && !onButton) { e.preventDefault(); doTurn(); }
        else if (turned && (e.key === 'j' || e.key === 'J' || e.key === 'ArrowLeft')) { e.preventDefault(); judge(false); }
        else if (turned && (e.key === 'k' || e.key === 'K' || e.key === 'ArrowRight')) { e.preventDefault(); judge(true); }
      });
      turnBtn.focus({ preventScroll: true });
    }
  }

  function show() {
    if (onKey) document.removeEventListener('keydown', onKey);
    onKey = null;
    const step = current(s);
    if (!step) return done();
    if (step.kind === 'meet') meet(step); else ask(step);
  }
  show();
}

// A double click or a double tap must not act on the screen its first click brought up: "Turn over" gives way to
// "Not yet" in the same place, and "Next card" to an answer. A click is such an echo when it comes within ECHO ms of
// a click on a control that is now gone from the page, and the browser counts it as the second click of a double
// click, or it would answer a card and is on the same spot (for browsers that do not count taps). The time limit
// keeps brisk clicking through "Next word" working: the browser's own double-click count runs for much longer.
// Clicks from the keyboard (detail 0) are left alone: focus never lands on an answer, and held keys are stopped below.
const ECHO = 350;
let lastClick: { on: Node; x: number; y: number; at: number } | null = null;
document.addEventListener('click', (e) => {
  if (!e.detail) return;
  const l = lastClick;
  const answers = !!(e.target as Element).closest('.fc-opt, .fc-judge');
  if (l && !l.on.isConnected && e.timeStamp - l.at < ECHO && (e.detail > 1 || (answers && Math.hypot(e.clientX - l.x, e.clientY - l.y) < 30))) {
    e.stopPropagation();
    e.preventDefault();
    return;
  }
  lastClick = { on: e.target as Node, x: e.clientX, y: e.clientY, at: e.timeStamp };
}, true);

// A held-down Enter or Space would click the next card's first button as soon as it appears.
document.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }, true);

/** Runs a review page; when no card can be loaded, says so and leaves a way back. */
export const run = (up: Deck['up'], begin: () => Promise<void>) => begin().catch(() => {
  root.replaceChildren(h('div', { class: 'sv-top' }, upLink(up)),
    h('p', { class: 'fc-status', role: 'alert' }, 'The cards did not load. Check your connection and reload the page.'));
  setBar();
});
