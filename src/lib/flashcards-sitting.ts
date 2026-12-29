// src/lib/flashcards-sitting.ts
// The order of one sitting. Words from before come first. New words come five at a time: the learner meets five, then is
// asked about those five. A missed word comes back three questions later, until it is right once. Pure: no storage and no
// page, so the review shell (src/scripts/flashcards-review-shell.ts) only draws the step this gives it.

import { random, shuffle } from './flashcards-choices.ts';

export const GROUP = 5; // new words met in a row
export const AGAIN = 3; // questions between a miss and the next try

export type Step =
  | { kind: 'meet'; k: string; n: number; of: number }   // new word n of `of` in its group
  | { kind: 'ask'; k: string; attempt: number };          // attempt 0 is the first try in this sitting

export interface Sitting {
  steps: Step[];    // what is left, the current step first
  words: number;    // different words in this sitting
  fresh: number;    // how many of them are new
  right: string[];  // right so far (each word once)
  again: string[];  // missed at least once, in the order of their first miss
}

/** A sitting: the due words (in the order given), then the new words in groups. */
export function start(due: string[], fresh: string[], group = GROUP): Sitting {
  const steps: Step[] = due.map(k => ({ kind: 'ask', k, attempt: 0 }));
  for (let i = 0; i < fresh.length; i += group) {
    const some = fresh.slice(i, i + group);
    some.forEach((k, n) => steps.push({ kind: 'meet', k, n: n + 1, of: some.length }));
    some.forEach(k => steps.push({ kind: 'ask', k, attempt: 0 }));
  }
  return { steps, words: due.length + fresh.length, fresh: fresh.length, right: [], again: [] };
}

export const current = (s: Sitting): Step | undefined => s.steps[0];
/** Words not yet right in this sitting. It goes down only on a right answer, because a missed word comes back. */
export const toGo = (s: Sitting): number => s.words - s.right.length;

/**
 * Move past the current step. For a question, `knew` says how it went: a missed word goes back in after the next
 * AGAIN questions (at the end when fewer are left, so at once when it was the last card). New words on the way are
 * met first; the second try never lands between two of them.
 */
export function next(s: Sitting, knew = true): Sitting {
  const [step, ...rest] = s.steps;
  if (!step) return s;
  if (step.kind === 'meet') return { ...s, steps: rest };
  if (knew) return { ...s, steps: rest, right: [...s.right, step.k] };
  let at = rest.length, asks = 0;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i].kind === 'ask' && ++asks === AGAIN) { at = i + 1; break; }
  }
  const steps = [...rest.slice(0, at), { kind: 'ask', k: step.k, attempt: step.attempt + 1 } as Step, ...rest.slice(at)];
  return { ...s, steps, again: s.again.includes(step.k) ? s.again : [...s.again, step.k] };
}

export interface Tally { words: number; fresh: number; before: number; up: number; again: string[] }
/** The numbers for the end of a sitting. `up` (right at the first try) and `again` add up to the words answered right. */
export function tally(s: Sitting): Tally {
  return { words: s.words, fresh: s.fresh, before: s.words - s.fresh, up: s.right.filter(k => !s.again.includes(k)).length, again: s.again };
}

/**
 * The same answers in a new order for try number `attempt` (0 is the first showing, left as it is). The right answer
 * never keeps the place it had the time before, so the learner cannot answer by place.
 */
export function reorder<T>(list: T[], isRight: (o: T) => boolean, attempt: number, seed: number): T[] {
  let out = list;
  for (let a = 1; a <= attempt; a++) {
    const was = out.findIndex(isRight);
    let now = shuffle(out, random(seed + a * 7919));
    if (now.length > 1 && now.findIndex(isRight) === was) now = [...now.slice(1), now[0]];
    out = now;
  }
  return out;
}
