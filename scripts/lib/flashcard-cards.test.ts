// scripts/lib/flashcard-cards.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './group-words.ts';
import { ayahText, pickAyah, shortGloss, dictForm, wholeVerb, type Card } from './flashcard-cards.ts';
import { cardKey, type SetsFile } from './flashcard-sets.ts';

const words = groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8')));

test('ayah text rebuilt from the corpus matches the text the lessons ship', () => {
  assert.equal(ayahText(words, '2:2').join(' '), 'ذَٰلِكَ ٱلْكِتَٰبُ لَا رَيْبَ فِيهِ هُدًى لِّلْمُتَّقِينَ');
  assert.equal(ayahText(words, '112:1').join(' '), 'قُلْ هُوَ ٱللَّهُ أَحَدٌ');
});

test('pickAyah takes the shortest ayah, then the first; long ones get a window around the word', () => {
  const lens = new Map([['1:1', 4], ['1:2', 3], ['1:3', 3], ['1:4', 20]]);
  assert.deepEqual(pickAyah([['1:1', 0], ['1:3', 1], ['1:2', 2]], lens).ref, '1:2');
  const long = pickAyah([['1:4', 15]], lens);
  assert.ok(long.to - long.from <= 12 && long.from <= 15 && 15 < long.to);
});

test('shortGloss keeps the meaning before the explanation', () => {
  assert.equal(shortGloss('from, of, out of: shows where something comes from'), 'from, of, out of');
  assert.equal(shortGloss('Allah, God'), 'Allah, God');
});

// ---- The generated card files ----
const sets: SetsFile = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8'));
const cards: Card[][] = sets.sets.map(s => {
  const f = `public/data/flashcards/set-${s.n}.json`;
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).cards : [];
});

test('one card file per set, same words in the same order', () => {
  sets.sets.forEach((s, i) => assert.deepEqual(cards[i].map(c => c.k), s.words.map(w => w.k), `Set ${s.n}`));
});

test('every card has a face, transliteration, meaning and count', () => {
  const gaps = cards.flat().filter(c => !c.ar || !c.tr || !c.gloss || !(c.count > 0)).map(c => c.k);
  assert.deepEqual(gaps, []);
});

const byKey = new Map(words.map(w => [w.key, w]));
test('every card has an ayah that contains the word, as the corpus writes it', () => {
  const byRef = new Map<string, string[]>();
  for (const c of cards.flat()) {
    const a = c.ayah;
    assert.ok(a, `${c.k} has no ayah`);
    const full = byRef.get(a.ref) ?? ayahText(words, a.ref);
    byRef.set(a.ref, full);
    assert.deepEqual(a.words, full.slice(a.from, a.to), `${c.k} ${a.ref}`);
    assert.ok(a.at >= a.from && a.at < a.to, `${c.k}: the marked word is inside the window`);
    assert.ok(a.to - a.from <= 12, `${c.k}: at most 12 words shown`);
    assert.equal(cardKey(byKey.get(`${a.ref}:${a.at + 1}`)!), c.k, `${c.k}: the marked word is this card's word`);
  }
});

test('every face is a real Quran form of that word, or the corpus dictionary form (no invented Arabic)', () => {
  const lookup = JSON.parse(readFileSync('public/data/word-lookup.json', 'utf8')).words as Record<string, string[][]>;
  const real = new Set(Object.values(lookup).flatMap(l => l.map(a => a[0])));
  const bad = cards.flat().filter(c => !real.has(c.ar) && c.ar !== dictForm(c.k)).map(c => `${c.k} ${c.ar}`);
  assert.deepEqual(bad, []);
});

test('faces are clean: no first letter doubled by the word before, no joining mark at the end, no digit', () => {
  const bad = cards.flat().filter(c => /^.[\u064B-\u0650\u0652]*\u0651/.test(c.ar) || /[\u06E2\u06ED]$/.test(c.ar) || /\d/.test(c.ar + c.tr) || /^(.)\1/.test(c.tr));
  assert.deepEqual(bad.map(c => `${c.k} ${c.ar} ${c.tr}`), []);
});

test('meanings say Allah, as Sahih International does', () => {
  const bad = cards.flat().filter(c => /\bGod\b/.test(c.gloss + ' ' + (c.more ?? ''))).map(c => c.k);
  assert.deepEqual(bad, ['الْلَّه|PN']);
});

test('Sets 11-50: short meanings, and the transliteration keeps every hamza', () => {
  const late = cards.slice(10).flat();
  assert.deepEqual(late.filter(c => c.gloss.length > 45).map(c => c.k), []);
  assert.deepEqual(late.filter(c => /al-ʾ|ūā$/.test(c.tr)).map(c => c.k), []);
  assert.deepEqual(late.filter(c => /[\u0624\u0626]/.test(c.ar.slice(1)) && !c.tr.includes('ʾ')).map(c => c.k), []);
});

test('a verb face is a whole word: a real Quran form, or a whole "he did" or "he does" form', () => {
  const lookup = JSON.parse(readFileSync('public/data/word-lookup.json', 'utf8')).words as Record<string, string[][]>;
  const real = new Set(Object.values(lookup).flatMap(l => l.map(a => a[0])));
  const bad = cards.flat().filter(c => c.k.endsWith('|V') && !real.has(c.ar) && !wholeVerb(c.ar, true));
  assert.deepEqual(bad.map(c => `${c.k} ${c.ar}`), []);
});

test('the committed card files match a fresh build (re-run npm run flashcards:data)', async () => {
  const { buildCards } = await import('./flashcard-cards.ts');
  const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
  const fresh = buildCards(sets, words, read('public/data/word-lookup.json').words,
    read('public/data/finder-layer.json'), read('src/data/vocab/lessons.json'), read('src/data/flashcards/overrides.json'),
    read('src/data/flashcards/ayah-words.json'));
  assert.deepEqual(JSON.parse(JSON.stringify(fresh)), cards);
});

test('every word of every example ayah has a short meaning under it', () => {
  for (const c of cards.flat()) {
    assert.equal(c.ayah.en?.length, c.ayah.words.length, `${c.k} ${c.ayah.ref}`);
    for (const m of c.ayah.en!) assert.ok(m.trim() && m.length <= 36 && !/[|\/\u2014"]/.test(m), `${c.ayah.ref}: ${m}`);
  }
});

test('a cut ayah never starts right after a "not" (8:17 would say the opposite)', () => {
  const nots = new Set(words.filter(w => w.stems.some(s => s.pos === 'NEG' || s.pos === 'PRO')).map(w => w.key));
  assert.deepEqual(cards.flat().filter(c => c.ayah.from > 0 && nots.has(`${c.ayah.ref}:${c.ayah.from}`)).map(c => c.ayah.ref), []);
});

test('look-alike cards are flagged; innamā shows as one word', () => {
  const twins = cards.flat().filter(c => c.twin).map(c => c.ar);
  assert.deepEqual([...new Set(twins)].sort(), ['لَا', 'مَا', 'إِذَا', 'لَوْلَآ', 'صَٰلِحٌ'].sort());
  assert.equal(cards.flat().find(c => c.k === 'مَا|PREV')?.ar, 'إِنَّمَا');
});
