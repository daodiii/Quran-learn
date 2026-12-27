// src/lib/flashcards-verb-store.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as verbs from './flashcards-verb-store.ts';
import * as words from './flashcards-store.ts';
import { known, startAt } from './flashcards-schedule.ts';

const NOW = Date.parse('2026-12-27T10:00:00'), DAY = 86_400_000;
const SAYS = 'قَالَ|V|IMPF|3MP', SAID = 'قَالَ|V|PERF|3MS', WORD = 'قَالَ|V';
const store = (init: Record<string, string> = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, m };
};
const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

test('saves and reads back; its key is its own', () => {
  const s = store();
  assert.equal(verbs.write(verbs.record(verbs.empty(), SAYS, true, NOW), s), true);
  assert.deepEqual([...s.m.keys()], ['qg-flashcards-verbs']);
  assert.deepEqual(verbs.read(s).cards, { [SAYS]: { box: 2, due: NOW + DAY, seen: NOW } });
});

test('a broken value starts fresh; one broken card does not take the others', () => {
  for (const raw of [null, '', '{', 'null', '[]', '{"v":2,"cards":{}}', '{"v":1,"cards":[]}', '{"v":1}']) assert.deepEqual(verbs.parse(raw), verbs.empty());
  const s = verbs.parse(JSON.stringify({ v: 1, startedAt: 'x', cards: { [SAYS]: { box: 3, due: 5 }, a: null, b: { box: 9, due: 1 }, c: { box: 1 }, d: { box: 1.5, due: 1 } } }));
  assert.deepEqual(s, { v: 1, startedAt: null, cards: { [SAYS]: { box: 3, due: 5 } } });
});

test('blocked storage reads as empty and says it did not save', () => {
  assert.deepEqual(verbs.read(blocked), verbs.empty());
  assert.equal(verbs.write(verbs.empty(), blocked), false);
});

test('words and verbs never touch each other', () => {
  const s = store();
  words.write(words.record(words.empty(), WORD, true, NOW), s);
  verbs.write(verbs.record(verbs.empty(), SAYS, true, NOW), s);
  const w = s.m.get('qg-flashcards'), v = s.m.get('qg-flashcards-verbs');
  verbs.write(verbs.record(verbs.read(s), SAID, true, NOW), s);
  assert.equal(s.m.get('qg-flashcards'), w);
  const v2 = s.m.get('qg-flashcards-verbs');
  assert.notEqual(v2, v);
  words.write(words.record(words.read(s), WORD, true, NOW), s);
  assert.equal(s.m.get('qg-flashcards-verbs'), v2);
  assert.equal(known({ [WORD]: { box: 4, due: 0 } }, { [WORD]: 1618 }).words, 1);
  assert.deepEqual(Object.keys(words.read(s).cards), [WORD]);
});

const sets = [Array.from({ length: 20 }, (_, i) => `a${i}`), Array.from({ length: 20 }, (_, i) => `b${i}`)];
test('5 new forms a day, counted over a reload; a whole set when the learner opens one', () => {
  let s = verbs.empty();
  assert.equal(verbs.verbSession(s.cards, sets, NOW).fresh.length, 5);
  s = verbs.record(verbs.record(s, 'a0', true, NOW), 'a1', false, NOW);
  assert.deepEqual(verbs.verbSession(s.cards, sets, NOW + 1000).fresh, ['a2', 'a3', 'a4']);
  assert.equal(verbs.verbSession(s.cards, sets, NOW + DAY).fresh.length, 5);
  assert.equal(verbs.verbSession({}, sets, NOW, { only: 2 }).fresh.length, 20);
});

test('"Start at Set 2" puts Set 1 into light review and new forms come from Set 2', () => {
  const cards = startAt({}, sets, 2, NOW), ses = verbs.verbSession(cards, sets, NOW);
  assert.equal(Object.values(cards).every(c => c.box === 3), true);
  assert.deepEqual([ses.due.length, ses.fresh[0], ses.set], [0, 'b0', 2]);
});

test('forms known, as a share of the verb words', () => {
  const cards = { a: { box: 4, due: 0 }, b: { box: 3, due: 0 }, c: { box: 7, due: 0 }, gone: { box: 7, due: 0 } };
  assert.deepEqual(verbs.knownForms(cards, { a: 100, b: 50, c: 94 }, 19400), { forms: 2, share: 0.01 });
});
