// src/lib/flashcards-schedule.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAPS, BOXES, TOTAL_WORDS, answer, cardType, session, startAt, known, isDue, weekAhead, nextReview, learning, answeredToday, begunToday, missed, dayStart, type Cards } from './flashcards-schedule.ts';

const T = 1_000_000_000_000;
const MIN = 60_000, DAY = 86_400_000;
const sets: string[][] = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8'))
  .sets.map((s: { words: { k: string }[] }) => s.words.map(w => w.k));
const counts: Record<string, number> = Object.fromEntries(
  JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8')).sets.flatMap((s: any) => s.words.map((w: any) => [w.k, w.count])));

test('gaps: seven boxes, 10 minutes to 60 days', () => {
  assert.equal(BOXES, 7);
  assert.deepEqual(GAPS, [10 * MIN, 1 * DAY, 3 * DAY, 7 * DAY, 14 * DAY, 30 * DAY, 60 * DAY]);
});

test('answer: a new word known goes to box 2, not known to box 1', () => {
  assert.deepEqual(answer({}, 'a', true, T).a, { box: 2, due: T + DAY, seen: T });
  assert.deepEqual(answer({}, 'a', false, T).a, { box: 1, due: T + 10 * MIN, seen: T });
});

test('answer: knew it moves up one box at a time, each with its own gap', () => {
  let c: Cards = { a: { box: 1, due: T, seen: T } };
  for (let box = 2; box <= 7; box++) {
    c = answer(c, 'a', true, T);
    assert.deepEqual(c.a, { box, due: T + GAPS[box - 1], seen: T });
  }
  c = answer(c, 'a', true, T + 1);
  assert.deepEqual(c.a, { box: 7, due: T + 1 + 60 * DAY, seen: T }, 'box 7 is the top; first answer time kept');
});

test('answer: not yet sends any box back to box 1', () => {
  for (let box = 1; box <= 7; box++) {
    assert.deepEqual(answer({ a: { box, due: T, seen: 5 } }, 'a', false, T).a, { box: 1, due: T + 10 * MIN, seen: 5 });
  }
});

test('answer: other cards and the input are left alone', () => {
  const c: Cards = { a: { box: 3, due: T }, b: { box: 5, due: T + 1 } };
  const out = answer(c, 'a', true, T);
  assert.deepEqual(out.b, { box: 5, due: T + 1 });
  assert.deepEqual(c.a, { box: 3, due: T });
});

test('cardType: choice for boxes 1-2, flip for 3-5, audio for 6-7 (flip with no word audio)', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(b => cardType(b, true)),
    ['choice', 'choice', 'flip', 'flip', 'flip', 'audio', 'audio']);
  assert.deepEqual([6, 7].map(b => cardType(b, false)), ['flip', 'flip']);
  assert.equal(cardType(1, false), 'choice');
});

test('session: an empty state gives the first 10 words of Set 1 and nothing due', () => {
  const s = session({}, sets, T);
  assert.deepEqual(s.due, []);
  assert.deepEqual(s.fresh, sets[0].slice(0, 10));
  assert.equal(s.set, 1);
});

test('session: due cards come oldest first, then new words; nothing is due early', () => {
  const c: Cards = { [sets[0][0]]: { box: 2, due: T - 5 }, [sets[0][1]]: { box: 1, due: T - 50 }, [sets[0][2]]: { box: 3, due: T + 1 } };
  const s = session(c, sets, T);
  assert.deepEqual(s.due, [sets[0][1], sets[0][0]]);
  assert.deepEqual(s.fresh, sets[0].slice(3, 13), 'new words skip the ones already started');
});

test('session: new words stay within the next unfinished set and are capped at 10', () => {
  const c: Cards = Object.fromEntries(sets[0].slice(0, 15).map(k => [k, { box: 2, due: T + DAY }]));
  assert.deepEqual(session(c, sets, T).fresh, sets[0].slice(15, 20), 'only 5 left in Set 1');
  const all1: Cards = Object.fromEntries(sets[0].map(k => [k, { box: 2, due: T + DAY }]));
  const s = session(all1, sets, T);
  assert.equal(s.set, 2);
  assert.deepEqual(s.fresh, sets[1].slice(0, 10));
  assert.equal(session(all1, sets, T, { newLimit: 3 }).fresh.length, 3);
});

test('session: limited to one set, due and new words come only from it', () => {
  const c: Cards = { [sets[0][0]]: { box: 1, due: T - 1 }, [sets[4][0]]: { box: 1, due: T - 1 } };
  const s = session(c, sets, T, { only: 5 });
  assert.deepEqual(s.due, [sets[4][0]]);
  assert.deepEqual(s.fresh, sets[4].slice(1), 'the whole rest of the set, not 10');
  assert.equal(s.set, 5);
});

test('session: every set started means no new words', () => {
  const c: Cards = Object.fromEntries(sets.flat().map(k => [k, { box: 4, due: T + DAY }]));
  const s = session(c, sets, T);
  assert.deepEqual(s, { due: [], fresh: [], set: null });
});

test("startAt(5) on an empty state: Sets 1-4 in box 3, spread out, Set 5 next", () => {
  const c = startAt({}, sets, 5, T);
  assert.equal(Object.keys(c).length, 80);
  assert.ok(Object.values(c).every(x => x.box === 3));
  assert.ok(Object.values(c).every(x => x.due > T), 'nothing is due on the first day');
  assert.equal(c[sets[0][0]].due, T + DAY, 'Set 1 comes back tomorrow');
  assert.equal(c[sets[3][19]].due, T + 4 * DAY, 'Set 4 on day 4, so no day has more than 20');
  const s = session(c, sets, T);
  assert.deepEqual(s.due, []);
  assert.equal(s.set, 5);
  assert.deepEqual(s.fresh, sets[4].slice(0, 10));
});

test('startAt keeps words already started and startAt(1) changes nothing', () => {
  const c: Cards = { [sets[0][0]]: { box: 6, due: T + 9 } };
  assert.deepEqual(startAt(c, sets, 3, T)[sets[0][0]], { box: 6, due: T + 9 });
  assert.deepEqual(startAt(c, sets, 1, T), c);
});

test('known: box 4 and up counts, with the share of the Quran\'s words', () => {
  const [a, b, c, d] = sets[0];
  const cards: Cards = { [a]: { box: 4, due: 0 }, [b]: { box: 7, due: 0 }, [c]: { box: 3, due: 0 }, [d]: { box: 1, due: 0 } };
  const k = known(cards, counts);
  assert.equal(TOTAL_WORDS, 77_429);
  assert.equal(k.words, 2);
  assert.equal(k.share, (counts[a] + counts[b]) / 77_429);
  assert.equal(Math.round(k.share * 1000) / 10, 7.4, 'min + Allah = 5,766 words = 7.4%');
  assert.deepEqual(known({}, counts), { words: 0, share: 0 });
});

test('known: Sets 1-10 are 67.6%, all 50 sets 89.2%', () => {
  const share = (n: number) => Math.round(1000 * known(Object.fromEntries(sets.slice(0, n).flat().map(k => [k, { box: 5, due: 0 }])), counts).share) / 10;
  assert.equal(share(10), 67.6);
  assert.equal(share(50), 89.2);
});

test('session: the 10 new words a day survive a reload', () => {
  const today = T - 3600_000;
  let c: Cards = {};
  for (const k of session(c, sets, T, { today }).fresh) c = answer(c, k, true, T);
  assert.equal(Object.keys(c).length, 10);
  assert.deepEqual(session(c, sets, T + 60_000, { today }).fresh, [], 'same day: no more new words');
  const tomorrow = today + DAY;
  assert.deepEqual(session(c, sets, tomorrow + 1, { today: tomorrow }).fresh, sets[0].slice(10, 20), 'next day: 10 more');
});

test('session: half the daily new words used leaves the other half', () => {
  const today = T - 1;
  let c: Cards = {};
  for (const k of sets[0].slice(0, 4)) c = answer(c, k, false, T);
  assert.deepEqual(session(c, sets, T + 1, { today }).fresh, sets[0].slice(4, 10));
});

test('session: a set page is not held back by the daily limit', () => {
  const today = T - 1;
  let c: Cards = {};
  for (const k of sets[0].slice(0, 10)) c = answer(c, k, true, T);
  assert.deepEqual(session(c, sets, T + 1, { today, only: 3 }).fresh, sets[2], 'all 20 words in one go');
});

test('startAt words do not count as new today', () => {
  const c = startAt({}, sets, 3, T);
  assert.deepEqual(session(c, sets, T, { today: T - 1 }).fresh, sets[2].slice(0, 10));
});

test('going over words from "Start at" does not use up the day\'s new words', () => {
  let c = startAt({}, sets, 6, T - 10 * DAY);
  for (const k of sets[0]) c = answer(c, k, true, T);
  assert.equal(c[sets[0][0]].seen, undefined);
  assert.equal(session(c, sets, T, { today: T - 1000 }).fresh.length, 10);
});

// ---- Release 4: a missed word stays due, and what is ahead ----
const NOON = new Date(2027, 0, 5, 12, 0, 0).getTime(); // local noon, so "today" and "tomorrow" are plain

test('isDue: a word in box 1 is due at once; any other box waits for its time', () => {
  assert.equal(isDue({ box: 1, due: T + 10 * MIN }, T), true);
  assert.equal(isDue({ box: 2, due: T + 1 }, T), false);
  assert.equal(isDue({ box: 2, due: T }, T), true);
  assert.equal(isDue({ box: 7, due: T - 1 }, T), true);
});

test('session: a word missed a moment ago is still in the review, after the words that were due before it', () => {
  let c: Cards = { [sets[0][0]]: { box: 3, due: T - 5, seen: 1 }, [sets[0][1]]: { box: 2, due: T - 9, seen: 1 } };
  c = answer(c, sets[0][1], false, T);
  assert.deepEqual(c[sets[0][1]], { box: 1, due: T + 10 * MIN, seen: 1 });
  assert.deepEqual(session(c, sets, T + 1000).due, [sets[0][0], sets[0][1]]);
  c = answer(c, sets[0][1], true, T + 2000);
  assert.deepEqual(c[sets[0][1]], { box: 2, due: T + 2000 + DAY, seen: 1 }, 'right on the second try: box 2, back tomorrow');
  assert.deepEqual(session(c, sets, T + 3000).due, [sets[0][0]]);
});

test('weekAhead: today holds what is due now and later today; each later day its own words; nothing past day 7', () => {
  const at = (days: number, hour = 9) => new Date(2027, 0, 5 + days, hour).getTime();
  const c: Cards = {
    a: { box: 2, due: at(-3) }, b: { box: 1, due: NOON + 10 * MIN }, c: { box: 2, due: at(0, 18) },
    d: { box: 3, due: at(1, 0) }, e: { box: 3, due: at(1, 23) }, f: { box: 4, due: at(6) }, g: { box: 5, due: at(7) }, h: { box: 7, due: at(40) },
  };
  assert.deepEqual(weekAhead(c, NOON), [3, 2, 0, 0, 0, 0, 1]);
  assert.deepEqual(weekAhead({}, NOON), [0, 0, 0, 0, 0, 0, 0]);
});

test('nextReview: the first time after now, and how many words that day has', () => {
  const at = (days: number, hour = 9) => new Date(2027, 0, 5 + days, hour).getTime();
  assert.equal(nextReview({}, NOON), null);
  assert.equal(nextReview({ a: { box: 2, due: NOON - 1 }, b: { box: 1, due: NOON + 5 } }, NOON), null, 'all of it is due now');
  const c: Cards = { a: { box: 2, due: at(1, 20) }, b: { box: 2, due: at(1, 8) }, c: { box: 3, due: at(3) }, d: { box: 2, due: NOON - 1 } };
  assert.deepEqual(nextReview(c, NOON), { at: at(1, 8), words: 2 });
  assert.deepEqual(nextReview({ a: { box: 2, due: at(0, 18) }, b: { box: 2, due: at(1) } }, NOON), { at: at(0, 18), words: 1 }, 'later today');
});

test('learning: started but not yet known', () => {
  assert.equal(learning({ a: { box: 1, due: 0 }, b: { box: 3, due: 0 }, c: { box: 4, due: 0 }, d: { box: 7, due: 0 } }), 2);
  assert.equal(learning({}), 0);
});

test('answeredToday: counts answers since midnight, in any box, and not yesterday\'s', () => {
  let c: Cards = {};
  c = answer(c, 'a', true, NOON - 3600_000);        // new, right
  c = answer(c, 'b', false, NOON - 60_000);         // new, missed
  c = answer({ ...c, c: { box: 5, due: NOON - DAY, seen: 1 } }, 'c', true, NOON - 1000); // an old word, right
  c = answer(c, 'd', true, dayStart(NOON) - 1000);  // yesterday, just before midnight
  assert.equal(answeredToday(c, NOON), 3);
  assert.equal(answeredToday({}, NOON), 0);
  assert.equal(answeredToday(startAt({}, sets, 2, NOON - 5 * DAY), NOON), 0, 'words placed by Start at days ago were never answered');
  // Set 3 placed today is due in 3 days, the wait of its box: without `seen` it would look answered just now.
  assert.equal(answeredToday(startAt({}, sets, 6, NOON), NOON), 0);
  assert.equal(answeredToday(startAt({}, sets, 6, NOON - DAY), NOON), 0);
  assert.equal(answeredToday({ w: { box: 1, due: NOON } }, NOON), 0, 'a word from the finder was never answered here');
});

test('begunToday: how many words of a set were first answered today', () => {
  let c: Cards = { old: { box: 3, due: NOON + DAY, seen: NOON - 2 * DAY }, finder: { box: 1, due: NOON } };
  c = answer(c, 'a', true, NOON - 60 * MIN);
  c = answer(c, 'b', false, NOON - 30 * MIN);
  assert.equal(begunToday(c, ['a', 'b', 'old', 'finder', 'not-started'], NOON), 2);
  assert.equal(begunToday(c, ['old', 'finder', 'not-started'], NOON), 0, 'a set no word of which was started today');
  assert.equal(begunToday(c, ['a', 'b'], NOON + DAY), 0, 'yesterday does not count');
  assert.equal(begunToday({}, [], NOON), 0);
});

test('missed: words in box 1 that an answer put there', () => {
  let c: Cards = { finder: { box: 1, due: NOON - 1000 } };
  c = answer(c, 'a', false, NOON);
  c = answer(c, 'b', true, NOON);
  assert.equal(missed(c), 1);
  assert.equal(missed(answer(c, 'a', true, NOON + MIN)), 0);
});
