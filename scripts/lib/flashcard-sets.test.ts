// scripts/lib/flashcard-sets.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseCorpusRows, groupWords } from './group-words.ts';
import { rankWords, makeSets, extendSets, shippedFirst, MERGES, KEPT_APART, SHIPPED, type SetsFile } from './flashcard-sets.ts';

const FIXTURE = [
  '(1:1:1:1)\tbi\tP\tPREFIX|bi+',
  '(1:1:1:2)\tsomi\tN\tSTEM|POS:N|LEM:{som|ROOT:smw|M|GEN',
  '(1:1:2:1)\t{ll~ahi\tPN\tSTEM|POS:PN|LEM:{ll~ah|ROOT:Alh|GEN',
  '(1:2:1:1)\thuwa\tPRON\tSTEM|POS:PRON|3MS',
  '(1:2:2:1)\t{ll~ahu\tPN\tSTEM|POS:PN|LEM:{ll~ah|ROOT:Alh|NOM',
  '(1:3:1:1)\tsomu\tN\tSTEM|POS:N|LEM:{som|ROOT:smw|M|NOM',
  '(1:3:2:1)\t<in~a\tACC\tSTEM|POS:ACC|LEM:<in~|SP:<in~',
  '(1:3:2:2)\tmaA\tPREV\tSTEM|POS:PREV|LEM:maA',
].join('\n');

test('each word counts once, under its last lemma stem; pronouns by person, gender and number', () => {
  const r = rankWords(groupWords(parseCorpusRows(FIXTURE)));
  assert.deepEqual(r.map(w => [w.k.split('|')[1], w.count]), [['N', 2], ['PN', 2], ['PRON', 1], ['PREV', 1]]);
  assert.equal(r[2].k, 'PRON:3MS|PRON');
  assert.equal(r.length, 4, 'innamā counts once, under mā, not also under inna');
});

test('merged pairs count as one card', () => {
  const fx = ['(1:1:1:1)\tyawoma\tT\tSTEM|POS:T|LEM:yawom|ROOT:ywm|ACC', '(1:1:2:1)\tyawomu\tN\tSTEM|POS:N|LEM:yawom|ROOT:ywm|NOM'].join('\n');
  const r = rankWords(groupWords(parseCorpusRows(fx)));
  assert.equal(r.length, 1);
  assert.equal(r[0].count, 2);
  assert.ok(r[0].k.endsWith('|N'));
});

test('ties break by first appearance in the Quran', () => {
  const r = rankWords(groupWords(parseCorpusRows(FIXTURE)));
  assert.ok(r[0].first < r[1].first, 'ism (1:1:1) comes before Allah (1:1:2)');
});

test('extendSets keeps existing sets and only appends', () => {
  const ranked = [1, 2, 3, 4, 5, 6].map(i => ({ k: `w${i}`, count: 10 - i, first: i }));
  const a = makeSets(ranked, 100, 2, 2);
  assert.equal(a.sets.length, 2);
  const b = extendSets(a, makeSets(ranked, 100, 3, 2));
  assert.deepEqual(b.sets.slice(0, 2), a.sets);
  assert.equal(b.sets.length, 3);
  const changed = makeSets([ranked[1], ranked[0], ...ranked.slice(2)], 100, 3, 2);
  assert.throws(() => extendSets(a, changed), /Set 1 would change/);
});

test('shipped words stay first even when a merge makes a new word more common; their counts refresh', () => {
  const ranked = [{ k: 'new', count: 9, first: 5 }, { k: 'w1', count: 8, first: 1 }, { k: 'w2', count: 7, first: 2 }];
  assert.deepEqual(shippedFirst(ranked, ['w1', 'w2']).map(w => w.k), ['w1', 'w2', 'new']);
  assert.throws(() => shippedFirst(ranked, ['gone']), /no longer counted/);
  const old = makeSets([{ k: 'w1', count: 5, first: 1 }, { k: 'w2', count: 4, first: 2 }], 100, 1, 2);
  assert.equal(extendSets(old, makeSets(shippedFirst(ranked, ['w1', 'w2']), 100, 1, 2)).sets[0].words[0].count, 8);
});

// ---- The real, committed sets ----
const file: SetsFile = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8'));
const ranking = rankWords(groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8'))));
const pct = (n: number) => Math.round(1000 * n / file.total) / 10;
const upTo = (s: number) => file.sets.slice(0, s).flatMap(x => x.words).reduce((n, w) => n + w.count, 0);

test('sets 1–50: 20 words each, coverage as the spec states', () => {
  assert.equal(file.total, 77429);
  assert.equal(file.sets.length, 50);
  for (const s of file.sets) assert.equal(s.words.length, 20, `Set ${s.n}`);
  for (const [n, share] of [[1, 32.8], [5, 57.0], [10, 67.6], [20, 78.1], [30, 83.4], [40, 86.8], [50, 89.2]]) assert.equal(pct(upTo(n)), share, `Sets 1–${n}`);
  const keys = file.sets.flatMap(s => s.words.map(w => w.k));
  assert.equal(new Set(keys).size, 1000, 'no word in two sets');
  for (const k of ['PRON:3MS|PRON', 'PRON:3MP|PRON']) assert.ok(file.sets[0].words.some(w => w.k === k), `${k} in Set 1`);
  for (const gone of Object.keys(MERGES)) assert.ok(!keys.includes(gone.normalize('NFC')), `${gone} is merged, not a card`);
});

test('the committed sets match a fresh count of the corpus', () => {
  const live = file.sets.slice(0, SHIPPED).flatMap(s => s.words.map(w => w.k));
  assert.deepEqual(makeSets(shippedFirst(ranking, live), 77429, 50).sets, file.sets);
});

test('one spelling is one card: every split spelling is merged or listed in KEPT_APART', () => {
  const inSets = new Set(file.sets.flatMap(s => s.words.map(w => w.k)));
  const kept = new Set(KEPT_APART.map(k => k.normalize('NFC')));
  const by = new Map<string, string[]>();
  for (const { k } of ranking) {
    const [lemma, pos] = k.normalize('NFC').split('|');
    if (pos === 'V' || pos === 'PRON') continue;
    const l = lemma.replace(/\d+$/, '');
    by.set(l, [...(by.get(l) ?? []), k]);
  }
  const split = [...by.values()].filter(v => v.length > 1 && v.some(k => inSets.has(k))).flat();
  assert.deepEqual(split.filter(k => !kept.has(k.normalize('NFC'))), []);
});

test('merges point at real words, never at another merge', () => {
  const targets = new Set(ranking.map(w => w.k.normalize('NFC')));
  for (const [from, to] of Object.entries(MERGES)) {
    assert.ok(targets.has(to.normalize('NFC')), `${from} -> ${to}`);
    assert.ok(!targets.has(from.normalize('NFC')), `${from} is still counted`);
  }
});

test('every non-pronoun card key is a finder key (lemma|POS in word-lookup.json)', () => {
  const lookup = JSON.parse(readFileSync('public/data/word-lookup.json', 'utf8'));
  const finderKeys = new Set<string>();
  for (const list of Object.values(lookup.words) as unknown[][][]) for (const a of list) finderKeys.add(`${a[3]}|${a[4]}`);
  const missing = file.sets.flatMap(s => s.words.map(w => w.k)).filter(k => !k.startsWith('PRON:') && !finderKeys.has(k));
  assert.deepEqual(missing, []);
});

// FROZEN. Sets 1–10 shipped with these words in this order. If this fails, a shipped set changed:
// put it back. Never update this hash to make the test pass.
const FROZEN_1_10 = 'f15132c364b8ad60f845e62cd66c21bd25ced3da7085a324e4a001e44ebea3ac';
test('sets 1–10 are frozen', () => {
  const keys = file.sets.slice(0, 10).map(s => s.words.map(w => w.k).join(',')).join('\n');
  assert.equal(createHash('sha256').update(keys).digest('hex'), FROZEN_1_10);
});

// FROZEN too, from the release of 2026-12. The same rule.
const FROZEN_11_50 = '3d88d2328b8ce50f18ac6c87832c33f5d8deebb68289481c95433358f5468f4b';
test('sets 11–50 are frozen', () => {
  const keys = file.sets.slice(10, 50).map(s => s.words.map(w => w.k).join(',')).join('\n');
  assert.equal(createHash('sha256').update(keys).digest('hex'), FROZEN_11_50);
});
