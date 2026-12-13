// src/lib/flashcards-store.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEY, empty, parse, serialize, read, write, migrate } from './flashcards-store.ts';
import { cardKeyForFinder, MERGES } from './flashcards-keys.ts';
import { KEY as FINDER_KEY, type Saved } from './finder-saved.ts';

const T = 1_000_000_000_000;
const lookup = JSON.parse(readFileSync('public/data/word-lookup.json', 'utf8')).words as Record<string, string[][]>;
const finderKeys = new Set<string>();
for (const list of Object.values(lookup)) for (const a of list) finderKeys.add(`${a[3]}|${a[4]}`);
const layerKeys = Object.keys(JSON.parse(readFileSync('public/data/finder-layer.json', 'utf8')));
const setKeys: string[] = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8'))
  .sets.flatMap((s: { words: { k: string }[] }) => s.words.map(w => w.k));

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
  const raw = JSON.stringify({ v: 1, startedAt: T, cards: { a: { box: 2, due: T }, b: { box: 'x', due: T }, c: { box: 9, due: T } },
    myWords: { d: { box: 1, due: T } } });
  assert.deepEqual(parse(raw), { v: 1, startedAt: T, cards: { a: { box: 2, due: T } }, myWords: { d: { box: 1, due: T } } });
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

test('every non-pronoun word of Sets 1-10 can be reached from a finder key', () => {
  const reached = new Set([...finderKeys].map(cardKeyForFinder));
  for (const k of setKeys.filter(k => !k.startsWith('PRON:'))) assert.ok(reached.has(k), k);
});

test('migrate: mapped words keep box (finder 0-4 is card 1-5) and due; unmapped words are named', () => {
  const words: Saved[] = [
    { k: 'قَالَ|V', box: 2, due: T + 5, added: T },
    { k: 'يَوْم|T', box: 0, due: T, added: T },              // merged into يَوْم|N
    { k: 'phrase|bismillah', box: 1, due: T, added: T },
    { k: '|PRON', box: 4, due: T, added: T },
  ];
  assert.ok(finderKeys.has('قَالَ|V') && finderKeys.has('يَوْم|T'), 'real finder keys');
  const r = migrate(empty(), words);
  assert.deepEqual(r.state.myWords, { 'قَالَ|V': { box: 3, due: T + 5 }, 'يَوْم|N': { box: 1, due: T } });
  assert.deepEqual(r.added, ['قَالَ|V', 'يَوْم|N']);
  assert.deepEqual(r.unmapped, ['phrase|bismillah', '|PRON']);
  assert.deepEqual(r.state.cards, {}, 'set progress is not touched');
});

test('migrate twice adds nothing, and never overwrites a word already in the deck', () => {
  const words: Saved[] = [{ k: 'قَالَ|V', box: 2, due: T, added: T }];
  const once = migrate(empty(), words).state;
  const later = { ...once, myWords: { 'قَالَ|V': { box: 6, due: T + 99 } } };
  const twice = migrate(later, words);
  assert.deepEqual(twice.added, []);
  assert.deepEqual(twice.state, later);
});

test('migrate never writes the finder list (it only returns a new state)', () => {
  const finderRaw = JSON.stringify({ v: 1, words: [{ k: 'قَالَ|V', box: 1, due: T, added: T }] });
  const st = fakeStorage({ [FINDER_KEY]: finderRaw });
  write(migrate(read(st), JSON.parse(finderRaw).words).state, st);
  assert.equal(st.data[FINDER_KEY], finderRaw);
  assert.deepEqual(st.writes, ['qg-flashcards']);
});
