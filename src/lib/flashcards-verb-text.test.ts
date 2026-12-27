// src/lib/flashcards-verb-text.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from '../../scripts/lib/group-words.ts';
import { verbUses } from '../../scripts/lib/verb-cards.ts';
import { bwToArabicSurface } from '../../scripts/lib/bw-surface.ts';
import { phrase, verbChoices, whenWho, type Meanings } from './flashcards-verb-text.ts';

const m: Meanings = {
  verbs: {
    'say|V': { en: ['say', 'says', 'said', 'said'] }, 'be|V': { en: ['be', 'is', 'was', '-'] },
    'wait|V': { en: ['be patient'] }, 'help|V': { en: ['help', 'helps', 'helped', '-'], it: 'always' },
  },
  phrases: { 'say|V|IMPF|2D': 'by hand' }, notes: {},
};
const says = (k: string) => phrase(k, m);

test('who and when in plain English', () => {
  assert.equal(says('say|V|PERF|3MP'), 'they said');
  assert.equal(says('say|V|IMPF|3FS'), 'she says');
  assert.equal(says('say|V|IMPF|2MP'), 'you all say');
  assert.equal(says('say|V|IMPV|2MS'), 'say! (to one person)');
  assert.equal(says('say|V|IMPV|2MP'), 'say! (to a group)');
  assert.equal(says('say|V|PERF.PASS|3MS'), 'he was said');
  assert.equal(says('say|V|IMPF.PASS|1P'), 'we are said');
  assert.equal(says('say|V|IMPF|2D'), 'by hand');
});

test('"to be" words and verbs that are said of things', () => {
  assert.equal(says('be|V|PERF|1S'), 'I was');
  assert.equal(says('be|V|IMPF|3MP'), 'they are');
  assert.equal(says('be|V|IMPF|1S'), 'I am');
  assert.equal(says('wait|V|PERF|3MP'), 'they were patient');
  assert.equal(says('wait|V|IMPV|2MS'), 'be patient! (to one person)');
  assert.equal(says('help|V|IMPF|3MS'), 'it helps');
  assert.match(says('help|V|IMPF|3FS'), /^it helps \(the “she” form\)$/);
});

// ---- the real cards ----
interface Row { k: string; en: string }
interface Card extends Row { ar: string; hidden: boolean; plain: boolean; note: string; parts: { role: string }[]; family: Row[]; pool: Row[];
  ayah: { ref: string; at: number; from: number; to: number; words: string[]; en: string[] } }
const cards: Card[] = Array.from({ length: 10 }, (_, i) =>
  JSON.parse(readFileSync(`public/data/flashcards/verbs/set-${i + 1}.json`, 'utf8')).cards).flat();
const verb = (k: string) => k.split('|').slice(0, 2).join('|');

test('within a verb no two forms read the same', () => {
  for (const c of cards) {
    const all = new Map([c, ...c.family].map(r => [r.k, r.en]));
    assert.equal(new Set(all.values()).size, all.size, `${c.k}: ${[...all.values()].join(', ')}`);
  }
});

test('every example ayah has a meaning under each word, and holds the card’s own word', () => {
  for (const c of cards) {
    const a = c.ayah;
    assert.equal(a.words.length, a.to - a.from, c.k);
    assert.equal(a.en.length, a.words.length, `${c.k} ${a.ref}`);
    assert.ok(a.en.every(Boolean), `${c.k} ${a.ref}`);
    assert.ok(a.at >= a.from && a.at < a.to, `${c.k} ${a.ref}`);
  }
});

test('a hidden root letter, a joined word and a form with no plain spelling each have a note', () => {
  for (const c of cards) if (c.hidden || !c.plain || c.parts.some(p => p.role === 'attached')) assert.ok(c.note, c.k);
  assert.deepEqual(cards.filter(c => /—|–/.test(c.note ?? '')).map(c => c.k), []);
});

test('four choices for all 200 cards, 50 seeds each', () => {
  const spelled = new Map<string, Set<string>>();
  for (const u of verbUses(groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8'))))) {
    spelled.set(u.k, (spelled.get(u.k) ?? new Set()).add(bwToArabicSurface(u.word.surfaceBw)));
  }
  assert.equal(cards.length, 200);
  for (const c of cards) {
    const [when, who] = whenWho(c.k);
    for (const o of c.pool) {
      assert.equal(verb(o.k), verb(c.k));
      assert.ok(!spelled.get(o.k)?.has(c.ar), `${c.k}: ${o.k} is also written ${c.ar}`);
    }
    for (let seed = 1; seed <= 50; seed++) {
      const four = verbChoices(c, c.pool, seed);
      assert.equal(new Set(four.map(o => o.en)).size, 4, `${c.k} seed ${seed}`);
      assert.equal(four.filter(o => o.k === c.k).length, 1);
      assert.ok(four.some(o => o.k !== c.k && whenWho(o.k)[0] === when), `${c.k}: another who`);
      assert.ok(four.some(o => o.k !== c.k && whenWho(o.k)[1] === who || when === 'IMPV'), `${c.k}: another when`);
      assert.deepEqual(four, verbChoices(c, c.pool, seed));
    }
  }
});

test('the answer moves around', () => {
  // Seeds as on the page: from the card's key and the day.
  const seedOf = (text: string) => [...text].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) | 0, 7);
  const at = [0, 0, 0, 0];
  for (const c of cards) for (let day = 1; day <= 50; day++) at[verbChoices(c, c.pool, seedOf(`${c.k}|day ${day}`)).findIndex(o => o.k === c.k)]++;
  for (const n of at) assert.ok(n > 2200 && n < 2800, at.join(' '));
});
