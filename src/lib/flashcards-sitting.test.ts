// src/lib/flashcards-sitting.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, next, current, toGo, tally, reorder, GROUP, AGAIN, type Sitting, type Step } from './flashcards-sitting.ts';

const ask = (k: string, attempt = 0): Step => ({ kind: 'ask', k, attempt });
const meet = (k: string, n: number, of: number): Step => ({ kind: 'meet', k, n, of });
const words = (n: number, p = 'w') => Array.from({ length: n }, (_, i) => `${p}${i + 1}`);
/** Runs a sitting to its end. `miss` says how many times each word is missed before it is right. */
function run(s: Sitting, miss: Record<string, number> = {}): { seen: string[]; end: Sitting } {
  const left = { ...miss }, seen: string[] = [];
  for (let guard = 0; current(s); guard++) {
    assert.ok(guard < 500, 'the sitting ends');
    const step = current(s)!;
    seen.push(`${step.kind}:${step.k}`);
    if (step.kind === 'ask' && left[step.k]) { left[step.k]--; s = next(s, false); } else s = next(s, true);
  }
  return { seen, end: s };
}

test('the numbers the design rests on', () => {
  assert.equal(GROUP, 5);
  assert.equal(AGAIN, 3);
});

test('nothing due and nothing new: an empty sitting', () => {
  const s = start([], []);
  assert.equal(current(s), undefined);
  assert.equal(toGo(s), 0);
  assert.deepEqual(tally(s), { words: 0, fresh: 0, before: 0, up: 0, again: [] });
  assert.equal(next(s), s, 'moving on at the end changes nothing');
});

test('words from before come first, as questions, in the order given', () => {
  const s = start(['a', 'b'], []);
  assert.deepEqual(s.steps, [ask('a'), ask('b')]);
  assert.equal(toGo(s), 2);
});

test('ten new words: meet five, five questions, meet five, five questions', () => {
  const w = words(10), s = start([], w);
  assert.deepEqual(s.steps, [
    ...w.slice(0, 5).map((k, i) => meet(k, i + 1, 5)), ...w.slice(0, 5).map(k => ask(k)),
    ...w.slice(5).map((k, i) => meet(k, i + 1, 5)), ...w.slice(5).map(k => ask(k)),
  ]);
  assert.equal(toGo(s), 10);
});

test('due words, then new words; a last group can be smaller than five', () => {
  const s = start(['d1', 'd2'], words(7));
  assert.deepEqual(s.steps.map(x => x.kind[0]).join(''), 'aa' + 'mmmmm' + 'aaaaa' + 'mm' + 'aa');
  assert.deepEqual(s.steps.filter(x => x.kind === 'meet').slice(5), [meet('w6', 1, 2), meet('w7', 2, 2)]);
});

test('a set of 20 new words is four groups of five', () => {
  const s = start([], words(20));
  assert.equal(s.steps.filter(x => x.kind === 'meet' && x.n === 1 && x.of === 5).length, 4);
  assert.equal(s.steps.length, 40);
});

test('meeting a word does not count it; a right answer does', () => {
  let s = start([], words(5));
  for (let i = 0; i < 5; i++) s = next(s);
  assert.equal(toGo(s), 5);
  assert.deepEqual(current(s), ask('w1'));
  s = next(s, true);
  assert.equal(toGo(s), 4);
  assert.deepEqual(s.right, ['w1']);
});

test('a missed word comes back three questions later, and the count stays', () => {
  let s = start(words(6, 'd'), []);
  s = next(s, false);
  assert.equal(toGo(s), 6);
  assert.deepEqual(s.steps, [ask('d2'), ask('d3'), ask('d4'), ask('d1', 1), ask('d5'), ask('d6')]);
  assert.deepEqual(s.again, ['d1']);
});

test('a miss with fewer than three questions left goes to the end; on the last card it comes back at once', () => {
  let s = start(['a', 'b', 'c'], []);
  s = next(s, false);
  assert.deepEqual(s.steps, [ask('b'), ask('c'), ask('a', 1)]);
  s = next(next(s, true), true);
  assert.deepEqual(s.steps, [ask('a', 1)]);
  s = next(s, false);
  assert.deepEqual(s.steps, [ask('a', 2)], 'the only card left is asked again');
  s = next(s, true);
  assert.equal(current(s), undefined);
  assert.deepEqual(tally(s), { words: 3, fresh: 0, before: 3, up: 2, again: ['a'] });
});

test('a second try never lands between two new words', () => {
  // d1 is missed with one question before the next group of new words.
  let s = start(['d1', 'd2'], words(5));
  s = next(s, false);
  assert.deepEqual(s.steps.map(x => `${x.kind[0]}:${x.k}`), ['a:d2', 'm:w1', 'm:w2', 'm:w3', 'm:w4', 'm:w5', 'a:w1', 'a:w2', 'a:d1', 'a:w3', 'a:w4', 'a:w5']);
  // The last question before a group: the second try waits until after two of the new questions.
  let t = start(['d1'], words(5));
  t = next(t, false);
  assert.deepEqual(t.steps.slice(0, 5).map(x => x.kind), Array(5).fill('meet'));
  assert.deepEqual(t.steps.slice(5).map(x => x.k), ['w1', 'w2', 'w3', 'd1', 'w4', 'w5']);
});

test('two misses of one word: it is on the second-try list once, and the sitting ends when it is right', () => {
  const { seen, end } = run(start(words(8, 'd'), []), { d2: 2 });
  assert.equal(seen.filter(x => x === 'ask:d2').length, 3);
  assert.deepEqual(end.again, ['d2']);
  assert.equal(toGo(end), 0);
  assert.equal(new Set(end.right).size, 8);
});

test('the end numbers add up: moved up plus second try is every word gone over', () => {
  const due = words(14, 'd'), fresh = words(10);
  const { end } = run(start(due, fresh), { d3: 1, d9: 2, w4: 1 });
  const t = tally(end);
  assert.deepEqual(t, { words: 24, fresh: 10, before: 14, up: 21, again: ['d3', 'd9', 'w4'] });
  assert.equal(t.up + t.again.length, t.words);
  assert.equal(t.before + t.fresh, t.words);
});

test('a missed new word is not met a second time', () => {
  const { seen } = run(start([], words(5)), { w2: 1 });
  assert.equal(seen.filter(x => x === 'meet:w2').length, 1);
  assert.equal(seen.filter(x => x === 'ask:w2').length, 2);
});

test('next leaves the sitting it was given alone', () => {
  const s = start(['a', 'b'], []), copy = JSON.stringify(s);
  next(s, false); next(s, true);
  assert.equal(JSON.stringify(s), copy);
});

test('reorder: the first showing is left as it is', () => {
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual(reorder(list, o => o === 'c', 0, 42), list);
});

test('reorder: the same four answers, and the right one moves on every try, for many seeds', () => {
  for (let seed = -50; seed < 450; seed++) {
    for (const right of ['a', 'b', 'c', 'd']) {
      const list = ['a', 'b', 'c', 'd'];
      let was = list.indexOf(right);
      for (let attempt = 1; attempt <= 4; attempt++) {
        const out = reorder(list, o => o === right, attempt, seed);
        assert.deepEqual([...out].sort(), list, 'no answer is lost or added');
        assert.notEqual(out.indexOf(right), was, `seed ${seed}, try ${attempt}: the right answer moved`);
        was = out.indexOf(right);
      }
    }
  }
  assert.deepEqual(reorder(['only'], () => true, 3, 1), ['only']);
  assert.deepEqual(reorder(['a', 'b', 'c', 'd'], o => o === 'a', 2, 7), reorder(['a', 'b', 'c', 'd'], o => o === 'a', 2, 7), 'the same seed and try give the same order');
});
