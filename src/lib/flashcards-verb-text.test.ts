// src/lib/flashcards-verb-text.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from '../../scripts/lib/group-words.ts';
import { verbUses } from '../../scripts/lib/verb-cards.ts';
import { bwToArabicSurface } from '../../scripts/lib/bw-surface.ts';
import { apart, builtWords, phrase, verbChoices, whenWho, wordHtml, type Meanings, type Part } from './flashcards-verb-text.ts';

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

test('how a form is built, in a few words for each part', () => {
  const part = (role: Part['role'], is?: string): Part => ({ ar: 'x', role, is });
  assert.deepEqual(builtWords('say|V|IMPF|3MP', [part('front'), part('verb'), part('end')], m), ['at the front: present', 'the verb: say', 'at the end: they']);
  assert.deepEqual(builtWords('say|V|PERF|3MS', [part('verb')], m), ['the verb: say. No ending: “he”, past']);
  assert.deepEqual(builtWords('say|V|IMPV|2MS', [part('verb')], m), ['the verb: say. No ending: a command to one person']);
  assert.deepEqual(builtWords('help|V|IMPF|3MS', [part('front'), part('verb'), part('attached', 'PRON:1P')], m), ['at the front: it, present', 'the verb: help', 'a joined word: us']);
  assert.deepEqual(builtWords('say|V|PERF.PASS|3MP', [part('verb'), part('end')], m), ['the verb: were said', 'at the end: they']);
  assert.throws(() => builtWords('say|V|PERF|3MS', [part('verb'), part('attached', 'PRON:9X')], m), /no words/);
});

test('front letter, ending and joined word are marked', () => {
  const html = (...p: [Part['role'], string][]) => wordHtml(p.map(([role, ar]) => ({ role, ar }))).replace(/^<span class="fc-apart">(.*)<\/span>$/, '$1');
  assert.equal(html(['front', 'يَ'], ['verb', 'قُولُ'], ['end', 'ونَ']), '<span class="p-front">يَ</span><span class="p-verb">قُولُ</span><span class="p-end">ونَ</span>');
  assert.equal(html(['front', 'يَ'], ['verb', 'حْكُمُ']), '<span class="p-front">يَ</span><span class="p-verb">حْكُمُ</span>');
  assert.equal(html(['verb', 'أَرْسَلْ'], ['end', 'نَا']), '<span class="p-verb">أَرْسَلْ</span><span class="p-end">نَا</span>');
});

test('a form with لا or a madda over a small alif keeps the font\'s own shapes; one card does, and none of its marks fall in a merged pair', () => {
  assert.equal(apart('وَكُلَا'), false);
  assert.deepEqual(cards.filter(c => !apart(c.ar)).map(c => c.ar), ['يُوحَىٰٓ']);
});

// ---- the real cards ----
interface Row { k: string; en: string }
interface Card extends Row { ar: string; hidden: boolean; plain: boolean; note: string; parts: { role: string }[]; family: Row[]; pool: Row[]; built: string[];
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

test('every part of every card has its few words', () => {
  for (const c of cards) assert.equal(c.built.length, c.parts.length, c.k);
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
