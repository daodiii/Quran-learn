// src/lib/flashcards-store.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEY, empty, parse, serialize, read, write, migrate, record } from './flashcards-store.ts';
import { cardKeyForFinder, MERGES } from './flashcards-keys.ts';
import { KEY as FINDER_KEY, type Saved } from './finder-saved.ts';

const T = 1_000_000_000_000;
const lookup = JSON.parse(readFileSync('public/data/word-lookup.json', 'utf8')).words as Record<string, string[][]>;
const finderKeys = new Set<string>();
for (const list of Object.values(lookup)) for (const a of list) finderKeys.add(`${a[3]}|${a[4]}`);
const layerKeys = Object.keys(JSON.parse(readFileSync('public/data/finder-layer.json', 'utf8')));
const setKeyList: string[] = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8'))
  .sets.flatMap((s: { words: { k: string }[] }) => s.words.map(w => w.k));
const setKeys = new Set(setKeyList);

/** A stand-in for localStorage that records every write. */
function fakeStorage(init: Record<string, string> = {}, fail = false) {
  const data = { ...init }; const writes: string[] = [];
  return {
    data, writes,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => { if (fail) throw new Error('QuotaExceededError'); writes.push(k); data[k] = v; },
  };
}

test('parse: nothing, bad JSON, a wrong version or a wrong shape all give an empty state', () => {
  for (const raw of [null, '', '{', '[]', 'null', '{"v":2,"cards":{}}', '{"v":1,"cards":[]}', '{"v":1}'])
    assert.deepEqual(parse(raw), empty(), String(raw));
});

test('parse: keeps good cards and drops broken ones', () => {
  const raw = JSON.stringify({ v: 1, startedAt: T, cards: { a: { box: 2, due: T, seen: 7 }, b: { box: 'x', due: T }, c: { box: 9, due: T } },
    myWords: { d: { box: 1, due: T, seen: 'x' } } });
  assert.deepEqual(parse(raw), { v: 1, startedAt: T, cards: { a: { box: 2, due: T, seen: 7 } }, myWords: { d: { box: 1, due: T } } });
});

test('serialize and parse round-trip', () => {
  const s = { ...empty(), startedAt: T, cards: { a: { box: 3, due: T + 1 } } };
  assert.deepEqual(parse(serialize(s)), s);
});

test('read and write use qg-flashcards; write returns false when storage fails', () => {
  assert.equal(KEY, 'qg-flashcards');
  const st = fakeStorage();
  assert.deepEqual(read(st), empty());
  const s = { ...empty(), cards: { a: { box: 1, due: T } } };
  assert.equal(write(s, st), true);
  assert.deepEqual(st.writes, ['qg-flashcards']);
  assert.deepEqual(read(st), s);
  assert.equal(write(s, fakeStorage({}, true)), false);
  assert.deepEqual(read({ getItem: () => { throw new Error('SecurityError'); } }), empty(), 'blocked storage reads as empty');
});

test('cardKeyForFinder: every real finder word key maps, phrases and attached endings do not', () => {
  for (const k of finderKeys) {
    const c = cardKeyForFinder(k);
    if (k.startsWith('|')) assert.equal(c, null, k);
    else assert.ok(c, k);
  }
  for (const k of layerKeys.filter(k => k.startsWith('phrase|'))) assert.equal(cardKeyForFinder(k), null, k);
  for (const [from, to] of Object.entries(MERGES)) assert.equal(cardKeyForFinder(from), to.normalize('NFC'));
});

test('every non-pronoun word of the sets can be reached from a finder key', () => {
  const reached = new Set([...finderKeys].map(cardKeyForFinder));
  for (const k of setKeyList.filter(k => !k.startsWith('PRON:'))) assert.ok(reached.has(k), k);
});

test('migrate: a set word joins the set cards, any other word My words; box and due kept; unmapped named', () => {
  const words: Saved[] = [
    { k: 'قَالَ|V', box: 2, due: T + 5, added: T },          // in Set 1
    { k: 'يَوْم|T', box: 0, due: T, added: T },              // merged into يَوْم|N, in Set 2
    { k: 'قَلَم|N', box: 3, due: T + 9, added: T },          // not in any set
    { k: 'phrase|bismillah', box: 1, due: T, added: T },
    { k: '|PRON', box: 4, due: T, added: T },
  ];
  assert.ok(finderKeys.has('قَالَ|V') && finderKeys.has('يَوْم|T') && finderKeys.has('قَلَم|N'), 'real finder keys');
  assert.ok(setKeys.has('قَالَ|V') && setKeys.has('يَوْم|N') && !setKeys.has('قَلَم|N'));
  const r = migrate(empty(), words, setKeys);
  assert.deepEqual(r.state.cards, { 'قَالَ|V': { box: 3, due: T + 5 }, 'يَوْم|N': { box: 1, due: T } });
  assert.deepEqual(r.state.myWords, { 'قَلَم|N': { box: 4, due: T + 9 } });
  assert.deepEqual(r.added, ['قَالَ|V', 'يَوْم|N', 'قَلَم|N']);
  assert.deepEqual(r.unmapped, ['phrase|bismillah', '|PRON']);
});

test('migrate twice adds nothing, and never overwrites a word already started', () => {
  const words: Saved[] = [{ k: 'قَالَ|V', box: 2, due: T, added: T }, { k: 'قَلَم|N', box: 0, due: T, added: T }];
  const once = migrate(empty(), words, setKeys).state;
  const later = { ...once, cards: { 'قَالَ|V': { box: 6, due: T + 99 } } };
  const twice = migrate(later, words, setKeys);
  assert.deepEqual(twice.added, []);
  assert.deepEqual(twice.state, later);
});

test('record: an answer goes to the deck that holds the word, a new word to the set cards', () => {
  const s = migrate(empty(), [{ k: 'قَلَم|N', box: 0, due: T, added: T }], setKeys).state;
  const a = record(s, 'قَلَم|N', true, T);
  assert.equal(a.myWords['قَلَم|N'].box, 2);
  assert.deepEqual(a.cards, {});
  const b = record(a, 'قَالَ|V', true, T);
  assert.equal(b.cards['قَالَ|V'].box, 2);
  assert.equal(b.myWords['قَالَ|V'], undefined);
});

test('progress saved before two words were joined moves to the joined card; the stronger box stays', () => {
  const raw = JSON.stringify({ v: 1, startedAt: T, cards: { 'قَبْل|N': { box: 2, due: T } , 'لَو|COND': { box: 5, due: T + 3 } },
    myWords: { 'قَبْل|T': { box: 4, due: T + 1 }, 'لَو|SUB': { box: 1, due: T }, 'بَيِّنَة|ADJ': { box: 3, due: T + 2 }, 'قَلَم|N': { box: 2, due: T } } });
  const s = parse(raw);
  assert.deepEqual(Object.keys(s.myWords).sort(), ['بَيِّنَة|N', 'قَلَم|N', 'قَبْل|N', 'لَو|COND'].sort());
  const r = migrate(s, [], setKeys);
  assert.deepEqual(r.state.cards, { 'قَبْل|N': { box: 4, due: T + 1 }, 'لَو|COND': { box: 5, due: T + 3 }, 'بَيِّنَة|N': { box: 3, due: T + 2 } });
  assert.deepEqual(r.state.myWords, { 'قَلَم|N': { box: 2, due: T } }, 'a word in no set stays');
  assert.equal(migrate(r.state, [], setKeys).state, r.state, 'a second run changes nothing');
  assert.deepEqual(parse(serialize(r.state)), r.state);
});

test('two joined entries in one deck become one card', () => {
  const s = parse(JSON.stringify({ v: 1, cards: { 'قَبْل|T': { box: 3, due: T, seen: 1 }, 'قَبْل|N': { box: 2, due: T } }, startedAt: null }));
  assert.deepEqual(s.cards, { 'قَبْل|N': { box: 3, due: T, seen: 1 } });
});

test('migrate never writes the finder list (it only returns a new state)', () => {
  const finderRaw = JSON.stringify({ v: 1, words: [{ k: 'قَالَ|V', box: 1, due: T, added: T }] });
  const st = fakeStorage({ [FINDER_KEY]: finderRaw });
  write(migrate(read(st), JSON.parse(finderRaw).words, setKeys).state, st);
  assert.equal(st.data[FINDER_KEY], finderRaw);
  assert.deepEqual(st.writes, ['qg-flashcards']);
});
