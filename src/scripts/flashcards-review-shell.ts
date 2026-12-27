// src/scripts/flashcards-review-shell.ts
// What the word review and the verb review share: today's queue, the card that turns over, the keys, judging, focus, the
// progress bar and saving after every answer. A deck gives it the front, the back, the choices and the last screen.
// Keys: 1–4 pick, Space turns over or moves on, J or ← "Not yet", K or → "I knew it".

import { ayahAudioUrl, parseAyahRef } from '../lib/ayah-ref';
import { h, ar, canSave, NO_SAVE, type Kid } from './flashcards-common';

export const root = document.getElementById('review')!;
export const say = (text: string) => { const s = document.getElementById('say')!; s.textContent = ''; s.textContent = text; };

export const icon = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
};
export const svg = (s: string) => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild as Node; };

/** The same card gives the same choices all day, and other ones tomorrow. */
export const seedOf = (k: string) => [...`${k}|${new Date().toDateString()}`].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) | 0, 7);

/** Progress in memory and on the device. When the browser will not save, the review goes on and says so once. */
export function keeper<S>(store: { read(): S; write(s: S): boolean }) {
  let state = store.read(), failed = !canSave();
  const notice = () => root.prepend(h('p', { class: 'fc-status', role: 'status' }, NO_SAVE));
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

export interface Face {
  type: 'choice' | 'flip';
  front: Kid[];
  back: HTMLElement;
  means: string;                            // read out when the card turns: "Correct: he said."
  options: { text: string; right: boolean }[];   // choice cards only
}
export interface Deck {
  up: { href: string; text: string };       // the link back, above the card
  optionsLabel: string;
  /** Long backs: after a pick the choices give way to the result on the back, and Next or the judging stays in reach below. */
  longBack?: boolean;
  face(k: string): Face;
  box(k: string): number | undefined;       // undefined: never answered
  record(k: string, knew: boolean): void;
  notice(): void;
  done(tally: Tally): HTMLElement;
}
export interface Tally { seen: number; up: number; back: number; fresh: number }

export function review(deck: Deck, queue: string[]) {
  let i = 0;
  const tally: Tally = { seen: 0, up: 0, back: 0, fresh: 0 };
  let onKey: ((e: KeyboardEvent) => void) | null = null;

  function top(): HTMLElement {
    const back = h('a', { href: deck.up.href }, svg(icon.back), deck.up.text);
    const bar = h('div', { class: 'fc-prog', 'aria-hidden': 'true' }, h('i', { style: `--p:${(i / queue.length) * 100}%` }));
    return h('div', {}, h('div', { class: 'fc-rv-top' }, back, h('span', {}, `${i + 1} of ${queue.length}`)), bar);
  }

  function answer(k: string, knew: boolean) {
    const box = deck.box(k), before = box ?? 0;
    if (box === undefined) tally.fresh++;
    deck.record(k, knew);
    tally.seen++;
    if (knew && deck.box(k)! > before) tally.up++;
    if (!knew) tally.back++;
  }

  function next() { i++; show(); }

  function done() {
    root.replaceChildren(deck.done(tally));
    deck.notice();
    const title = root.querySelector('h1') as HTMLElement;
    title.setAttribute('tabindex', '-1');
    title.focus();
  }

  function show() {
    if (onKey) document.removeEventListener('keydown', onKey);
    onKey = null;
    if (i >= queue.length) return done();
    const k = queue[i], face = deck.face(k);
    const front = h('div', { class: 'fc-face front' });
    const back = h('div', { class: 'fc-face back' }, face.back);
    const card = h('div', { class: 'fc-card' }, front, back);
    const under = h('div', { class: 'fc-under' });
    const flip = () => {
      card.classList.add('flipped');
      if (deck.longBack) under.classList.add('fc-reach');
      // The top of a long back may be above the screen after a tap on the last choice.
      if (deck.longBack && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
    };

    if (face.type === 'choice') {
      front.append(h('div', { class: 'fc-front' }, ...face.front));
      const group = h('div', { class: 'fc-opts', role: 'group', 'aria-label': deck.optionsLabel });
      let picked = false;
      const nextBtn = h('button', { type: 'button', class: 'fc-btn primary', hidden: '' }, 'Next card ', h('kbd', {}, 'Space'));
      nextBtn.addEventListener('click', next);
      const pick = (n: number) => {
        if (picked) return;
        picked = true;
        const right = face.options[n].right;
        if (deck.longBack) {
          group.remove();
          face.back.prepend(right
            ? h('p', { class: 'fc-res ok' }, svg(icon.tick), 'Correct')
            : h('p', { class: 'fc-res no' }, svg(icon.cross), `Not quite. You picked “${face.options[n].text}”.`));
        } else [...group.children].forEach((b, j) => {
          const el = b as HTMLElement;
          el.setAttribute('aria-disabled', 'true');
          if (face.options[j].right) { el.classList.add('right'); el.append(h('span', { class: 'fc-otag' }, svg(icon.tick), 'Correct')); }
          else if (j === n) { el.classList.add('wrong'); el.append(h('span', { class: 'fc-otag' }, svg(icon.cross), 'Your pick')); }
          else el.classList.add('dim');
        });
        answer(k, right);
        say(right ? `Correct: ${face.means}.` : `Not quite. It means ${face.means}.`);
        flip();
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: !!deck.longBack });
      };
      face.options.forEach((o, n) => {
        const b = h('button', { type: 'button', class: 'fc-opt' }, h('span', { class: 'fc-ol' }, String(n + 1)), h('span', { class: 'fc-ot' }, o.text));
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
      front.append(h('div', { class: 'fc-front' }, ...face.front, turn));
      const no = h('button', { type: 'button', class: 'fc-btn' }, 'Not yet ', h('kbd', {}, 'J'));
      const yes = h('button', { type: 'button', class: 'fc-btn primary' }, 'I knew it ', h('kbd', {}, 'K'));
      const judging = h('div', { class: 'fc-judge' }, no, yes);
      if (deck.longBack) { judging.hidden = true; under.append(judging); } else back.append(judging);
      let turned = false, judged = false;
      // Focus goes to the back itself, not a button, so a second Space cannot answer by mistake.
      back.setAttribute('tabindex', '-1');
      back.setAttribute('aria-label', 'Back of the card');
      const doTurn = () => { if (turned) return; turned = true; judging.hidden = false; flip(); say(`It means ${face.means}.`); back.focus({ preventScroll: true }); };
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
    deck.notice();
    (face.type === 'choice' ? under.querySelector('button') : front.querySelector('button'))?.focus({ preventScroll: true });
  }
  show();
}

// A held-down Enter or Space would click the next card's first button as soon as it appears.
document.addEventListener('keydown', (e) => { if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(); }, true);

/** Runs a review page; when no card can be loaded, says so. */
export const run = (start: () => Promise<void>) => start().catch(() => {
  root.replaceChildren(h('p', { class: 'fc-status', role: 'alert' }, 'The cards did not load. Check your connection and reload the page.'));
});
