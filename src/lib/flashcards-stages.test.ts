// src/lib/flashcards-stages.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STAGES, stageOf } from './flashcards-stages.ts';

test('the stages cover every set once, in order', () => {
  const n = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8')).sets.length;
  assert.deepEqual(STAGES.flatMap(s => Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i)),
    Array.from({ length: n }, (_, i) => i + 1));
});

test('stageOf finds the stage of a set', () => {
  assert.deepEqual([1, 5, 6, 10, 11, 20, 21, 40, 41, 50].map(n => stageOf(n).n), [1, 1, 2, 2, 3, 3, 4, 5, 6, 6]);
});
