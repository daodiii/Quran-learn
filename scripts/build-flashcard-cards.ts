// scripts/build-flashcard-cards.ts
// Writes public/data/flashcards/set-<n>.json, the cards for each set in src/data/flashcards/sets.json.
//   npm run flashcards:data
// Re-run after a gloss fix in the curated sources (finder layer, word lookup). The tests check every card.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './lib/group-words.ts';
import { buildCards } from './lib/flashcard-cards.ts';

const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const sets = read('src/data/flashcards/sets.json');
const words = groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8')));
const all = buildCards(sets, words, read('public/data/word-lookup.json').words,
  read('public/data/finder-layer.json'), read('src/data/vocab/lessons.json'),
  read('src/data/flashcards/overrides.json'), read('src/data/flashcards/ayah-words.json'));

mkdirSync('public/data/flashcards', { recursive: true });
all.forEach((cards, i) => {
  const s = sets.sets[i];
  writeFileSync(`public/data/flashcards/set-${s.n}.json`, JSON.stringify({ n: s.n, share: s.share, cards }) + '\n');
});
const flat = all.flat();
console.log(`${all.length} sets, ${flat.length} cards; no meaning: ${flat.filter(c => !c.gloss).length}; ` +
  `meaning not yet confirmed: ${flat.filter(c => c.check).length}; in a lesson: ${flat.filter(c => c.lessons.length).length}`);
