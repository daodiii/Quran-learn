// src/lib/flashcards-choices.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { meaningWords, wrongChoices, choiceCard, posOf, setsToLoad, type Option } from './flashcards-choices.ts';

const sets: Option[][] = Array.from({ length: 50 }, (_, i) =>
  JSON.parse(readFileSync(`public/data/flashcards/set-${i + 1}.json`, 'utf8')).cards
    .map((c: Option) => ({ k: c.k, ar: c.ar, gloss: c.gloss })));
const find = (gloss: string, set = 0) => sets[set].find(c => c.gloss === gloss)!;
const shares = (a: Option, b: Option) => [...meaningWords(a.gloss)].some(w => meaningWords(b.gloss).has(w));

test('meaningWords: separate words, no "to"/"the", no bracketed notes', () => {
  assert.deepEqual([...meaningWords('to say, to speak')], ['say', 'speak']);
  assert.deepEqual([...meaningWords('that, to')], ['that']);
  assert.deepEqual([...meaningWords('you (one man)')], ['you']);
  assert.deepEqual([...meaningWords('the Hereafter; last')], ['hereafter', 'last']);
});

test('posOf: the tag after the bar', () => {
  assert.equal(posOf('قَالَ|V'), 'V');
  assert.equal(posOf('PRON:3MS|PRON'), 'PRON');
});

test('Set 1 has only 3 verbs, so a verb card borrows verbs from later sets', () => {
  const qala = find('to say, to speak');
  assert.equal(sets[0].filter(c => posOf(c.k) === 'V').length, 3);
  for (let seed = 1; seed <= 20; seed++) {
    const w = wrongChoices(qala, sets, 1, seed);
    assert.equal(w.length, 3);
    assert.ok(w.every(c => posOf(c.k) === 'V'), `seed ${seed}: ${w.map(c => c.k)}`);
  }
});

test('earlier sets come first: a Set 1 noun on a learner at Set 5 uses only Sets 1-5 nouns', () => {
  const rabb = find('Lord, master');
  for (let seed = 1; seed <= 20; seed++) {
    const w = wrongChoices(rabb, sets, 5, seed);
    const inFirst5 = new Set(sets.slice(0, 5).flat().map(c => c.k));
    assert.ok(w.every(c => posOf(c.k) === 'N' && inFirst5.has(c.k)), w.map(c => c.k).join(' '));
  }
});

test('setsToLoad: the cards\' sets plus the current set and two neighbours', () => {
  assert.deepEqual(setsToLoad([1], 1, 50), [1, 2, 3]);
  assert.deepEqual(setsToLoad([], 1, 50), [1, 2, 3]);
  assert.deepEqual(setsToLoad([2, 9, 9], 50, 50), [2, 9, 48, 49, 50]);
  assert.deepEqual(setsToLoad([5], 5, 50), [3, 4, 5]);
});

test('every card gets 3 valid wrong choices from only the sets a review loads, on many seeds', () => {
  for (let s = 0; s < 50; s++) for (const current of [s + 1, 50]) for (const card of sets[s]) for (let seed = 1; seed <= 3; seed++) {
    const load = setsToLoad([s + 1], current, 50);
    const loaded = sets.map((x, i) => (load.includes(i + 1) ? x : []));
    const opts = [card, ...wrongChoices(card, loaded, current, seed)];
    assert.equal(opts.length, 4, card.k);
    assert.equal(new Set(opts.map(o => o.k)).size, 4, `${card.k}: repeated choice`);
    assert.equal(new Set(opts.map(o => o.ar)).size, 4, `${card.k}: two choices with the same Arabic`);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++)
      assert.ok(!shares(opts[i], opts[j]), `${card.k}: "${opts[i].gloss}" and "${opts[j].gloss}" share a word`);
  }
});

test('mā "what" never appears with mā "not", nor lā with lā', () => {
  const twins = sets.flat().filter(c => c.ar === 'مَا' || c.ar === 'لَا');
  assert.ok(twins.length >= 6);
  for (const card of twins) for (let seed = 1; seed <= 30; seed++)
    assert.ok(wrongChoices(card, sets, 10, seed).every(c => c.ar !== card.ar), card.k);
});

test('a seed gives the same choices every time; another seed may differ', () => {
  const qala = find('to say, to speak');
  assert.deepEqual(wrongChoices(qala, sets, 10, 7), wrongChoices(qala, sets, 10, 7));
  const seen = new Set(Array.from({ length: 20 }, (_, i) => wrongChoices(qala, sets, 10, i + 1).map(c => c.k).join()));
  assert.ok(seen.size > 1);
});

test('choiceCard: the answer plus 3, shuffled, answer not always first', () => {
  const qala = find('to say, to speak');
  const places = new Set<number>();
  for (let seed = 1; seed <= 20; seed++) {
    const c = choiceCard(qala, sets, 1, seed);
    assert.equal(c.length, 4);
    assert.equal(c.filter(o => o.k === qala.k).length, 1);
    places.add(c.findIndex(o => o.k === qala.k));
  }
  assert.ok(places.size > 1);
});
