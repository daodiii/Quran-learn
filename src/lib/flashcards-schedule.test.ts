// src/lib/flashcards-schedule.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GAPS, BOXES, TOTAL_WORDS, answer, cardType, session, startAt, known, type Cards } from './flashcards-schedule.ts';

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
