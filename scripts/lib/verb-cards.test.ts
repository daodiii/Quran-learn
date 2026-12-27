// scripts/lib/verb-cards.test.ts
// Expected numbers come from the spec, "Release 3: Verb deck" (measured 2026-12-27).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './group-words.ts';
import { verbUses, rankVerbs, leftOut, buildVerbCards, SHIPPED_VERB_SETS } from './verb-cards.ts';
import { extendSets, makeSets, shippedFirst } from './flashcard-sets.ts';
import { bwToArabicSurface } from './bw-surface.ts';

const words = groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8')));
const uses = verbUses(words);
const ranked = rankVerbs(uses);
const verbOf = (k: string) => k.split('|').slice(0, 2).join('|');
const sum = (n: number) => ranked.slice(0, n).reduce((t, r) => t + r.count, 0);

test('every verb of the Quran is counted once: 19,356 words, 1,464 verbs, 4,651 cards', () => {
  assert.equal(uses.length, 19356);
  assert.equal(new Set(uses.map(u => u.verb)).size, 1464);
  assert.equal(new Set(uses.map(u => u.k)).size, 4651);
});

test('a word that ends in another word still counts under its verb (biʾsamā)', () => {
  assert.equal(uses.find(u => u.key === '2:90:1')!.verb, 'بِئْسَ|V');
});

test('mood, wa- and object endings do not make a new card; tense, voice and person do', () => {
  const says = uses.filter(u => u.k === 'قَالَ|V|IMPF|3MP');
  assert.equal(says.length, 119);
  assert.equal(says.filter(u => !u.mood).length, 102);
  assert.equal(uses.filter(u => u.k === 'قَالَ|V|PERF.PASS|3MS').length, 49);
});

test('"you two" is one person, however the corpus tags it', () => {
  assert.equal(uses.filter(u => u.who === '2D').length, 73);
  assert.equal(uses.filter(u => /^2[MF]D$/.test(u.who)).length, 0);
});

test('13 active words the corpus calls passive are counted as active', () => {
  const fixed = uses.filter(u => !u.passive && u.stem.featureTokens.includes('PASS')).map(u => u.key);
  assert.deepEqual(fixed.sort(), ['16:88:7', '17:35:4', '17:97:26', '18:13:10', '23:35:4', '23:82:3', '26:21:4', '37:16:2', '37:53:2',
    '39:73:18', '3:159:5', '50:3:2', '56:47:4'].sort());
});

test('when and who, as in the tables of the spec', () => {
  const count = (f: (u: (typeof uses)[number]) => string) => uses.reduce<Record<string, number>>((t, u) => ({ ...t, [f(u)]: (t[f(u)] ?? 0) + 1 }), {});
  assert.deepEqual(count(u => u.k.split('|')[2]), { PERF: 8529, 'PERF.PASS': 621, IMPF: 7824, 'IMPF.PASS': 506, IMPV: 1876 });
  const names: Record<string, string> = { '3MS': 'he', '3FS': 'she', '3MP': 'they', '3FP': 'they (women)', '3MD': 'they two', '3FD': 'they two', '2MS': 'you',
    '2FS': 'you (one woman)', '2MP': 'you all', '2FP': 'you (women)', '2D': 'you two', '1S': 'I', '1P': 'we' };
  assert.deepEqual(count(u => names[u.who] ?? u.who), { he: 6660, they: 4398, 'you all': 2800, we: 1860, you: 1685, she: 1080, I: 573, 'they (women)': 87,
    'they two': 84, 'you two': 73, 'you (one woman)': 38, 'you (women)': 18 });
});

test('verbs whose past does not mean the past are left out: 262 words', () => {
  assert.equal(uses.filter(leftOut).length, 262);
  assert.equal(ranked.length, 4635);
});

test('coverage as the spec states, most used first', () => {
  for (const [sets, share] of [[1, 19.9], [2, 26.4], [5, 35.3], [10, 44.5], [15, 50.7], [20, 55.3], [50, 71.9]]) {
    assert.equal(Math.round(1000 * sum(sets * 20) / 19356) / 10, share, `Sets 1–${sets}`);
  }
  assert.equal(new Set(ranked.slice(0, 200).map(r => verbOf(r.k))).size, 92);
  assert.equal(ranked[0].k, 'قَالَ|V|PERF|3MS');
});

test('every verb of verb Sets 1–10 is in the word deck, and those of Set 1 in word Sets 1–4', () => {
  const word = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8')).sets as { n: number; words: { k: string }[] }[];
  const setOf = new Map(word.flatMap(s => s.words.map(w => [w.k, s.n] as const)));
  assert.deepEqual(ranked.slice(0, 200).map(r => verbOf(r.k)).filter(v => !setOf.has(v)), []);
  assert.equal(Math.max(...ranked.slice(0, 20).map(r => setOf.get(verbOf(r.k))!)), 4);
});

const file = makeSets(ranked, uses.length, 10);
test('10 sets of 20, no card twice', () => {
  assert.equal(file.sets.length, 10);
  assert.equal(new Set(file.sets.flatMap(s => s.words.map(w => w.k))).size, 200);
  assert.equal(file.sets[0].share, 19.9);
});

// FROZEN. Verb Sets 1–10 ship with these cards in this order. If this fails, a shipped set changed:
// put it back. Never update this hash to make the test pass.
const FROZEN_VERBS_1_10 = '890a7ed7297ca1d9ab4a1a26779bd3ef02361195517482ae8f7a71ab69fe0949';
test('verb sets 1–10 are frozen, and a fresh count gives the same file', () => {
  const saved = JSON.parse(readFileSync('src/data/flashcards/verb-sets.json', 'utf8')) as typeof file;
  const keys = saved.sets.slice(0, 10).map(s => s.words.map(w => w.k).join(',')).join('\n');
  assert.equal(createHash('sha256').update(keys).digest('hex'), FROZEN_VERBS_1_10);
  assert.deepEqual(file, saved);
  const live = saved.sets.slice(0, SHIPPED_VERB_SETS).flatMap(s => s.words.map(w => w.k));
  const longer = extendSets(saved, makeSets(shippedFirst(ranked, live), uses.length, 12), SHIPPED_VERB_SETS);
  assert.equal(longer.sets.length, 12);
  assert.deepEqual(longer.sets.slice(0, 10), saved.sets);
});

// ---- the cards ----
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const cards = buildVerbCards(file, words, read('src/data/flashcards/verb-meanings.json'), read('src/data/flashcards/ayah-words.json')).flat();

test('the card files on disk are what the generator writes now', () => {
  const lessons = new Map<string, string[]>(read('src/data/flashcards/sets.json').sets.flatMap((s: { n: number }) =>
    read(`public/data/flashcards/set-${s.n}.json`).cards.map((c: { k: string; lessons: string[] }) => [c.k, c.lessons])));
  const now = buildVerbCards(file, words, read('src/data/flashcards/verb-meanings.json'), read('src/data/flashcards/ayah-words.json'), v => lessons.get(v) ?? []);
  now.forEach((list, i) => assert.deepEqual(read(`public/data/flashcards/verbs/set-${i + 1}.json`),
    JSON.parse(JSON.stringify({ n: i + 1, share: file.sets[i].share, cards: list })), `set ${i + 1}: run npm run flashcards:verbs`));
});

const card = (k: string) => cards.find(c => c.k === k)!;
const parts = (k: string) => card(k).parts.map(p => `${p.role}:${p.ar}`);

test('every spelling shown is written that way in the Quran, for that card', () => {
  const real = new Map<string, Set<string>>();
  for (const u of uses) real.set(u.k, (real.get(u.k) ?? new Set()).add(bwToArabicSurface(u.word.surfaceBw)));
  for (const c of cards) for (const r of [c, ...c.family]) assert.ok(real.get(r.k)!.has(r.ar), `${r.k} ${r.ar}`);
});

test('the parts put back together give the spelling', () => {
  for (const c of cards) assert.equal(c.parts.map(p => p.ar).join('').normalize('NFC'), c.ar, c.k);
});

test('front letter, verb and ending', () => {
  assert.deepEqual(parts('قَالَ|V|IMPF|3MP'), ['front:يَ', 'verb:قُولُ', 'end:ونَ']);
  assert.deepEqual(parts('قَالَ|V|IMPV|2MS'), ['verb:قُلْ']);
  assert.deepEqual(parts('قَالَ|V|PERF|3FS'), ['verb:قَالَ', 'end:تْ']);
});

test('193 cards stand alone, 7 name what is attached, 3 have no plain present', () => {
  const loose = cards.filter(c => c.parts.some(p => p.role === 'attached'));
  assert.equal(loose.length, 7);
  assert.ok(loose.every(c => c.parts.every(p => p.role !== 'attached' || p.is)));
  assert.equal(cards.filter(c => !c.plain && !loose.includes(c)).length, 3);
  assert.equal(cards.filter(c => !loose.includes(c) && c.hidden).length, 81);
});

test('a card shows a spelling the next word has not changed, when there is one', () => {
  assert.equal(card('هَدَى|V|PERF|3MS').ar, 'هَدَىٰ');
  assert.equal(card('رَءَا|V|IMPF|2MS').ar, 'تَرَىٰ');
});

test('no part starts with a loose vowel sign', () => {
  for (const c of cards) for (const p of c.parts) assert.doesNotMatch(p.ar, /^[\u064B-\u0652\u0670]/, `${c.k} ${p.ar}`);
});

test('transliteration: the silent alif is not read, a hamza on a line is', () => {
  assert.equal(card('قَالَ|V|PERF|3MP').tr, 'qālū');
  assert.equal(card('رَءَا|V|PERF|3MP').tr, 'raʾaw');
  assert.equal(card('سَأَلَ|V|IMPF|3MP').tr, 'yasʾalūna');
  assert.deepEqual(cards.filter(c => /ūā|awā$/.test(c.tr)), []);
});

test('with no plain present, the full form after an, lan comes first, then the most used short one', () => {
  assert.equal(card('كَانَ|V|IMPF|1P').ar, 'نَكُن');   // never نَكُونَ on its own; نَكُ is rarer
  assert.equal(card('كَانَ|V|IMPF|1S').ar, 'أَكُونَ');
});

test('the family: 8 most used forms, plus this card when it ranks lower; most used first', () => {
  const kun = card('كَانَ|V|IMPF|1P');
  assert.equal(kun.family.length, 9);
  assert.equal(kun.family.at(-1)!.k, kun.k);
  assert.equal(cards.filter(c => c.family.length === 9).length, 8);
  // a family form that never stands alone says what is joined to it
  const gave = card('آتَى|V|IMPV|2MP').family.find(r => r.k === 'آتَى|V|PERF|3MS')!;
  assert.equal(gave.parts!.at(-1)!.role, 'attached');
  assert.equal(gave.parts!.map(p => p.ar).join('').normalize('NFC'), gave.ar);
  assert.equal(card('قَالَ|V|IMPF|3MP').family[0].parts, undefined);
  assert.equal(card('قَالَ|V|IMPF|3MP').forms, 25);
  assert.equal(card('قَالَ|V|IMPF|3MP').verbCount, 1618);
});
