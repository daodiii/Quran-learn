// scripts/build-verb-cards.ts
// Writes public/data/flashcards/verbs/set-<n>.json, the cards for each set in src/data/flashcards/verb-sets.json.
//   npm run flashcards:verbs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './lib/group-words.ts';
import { buildVerbCards, verbUses } from './lib/verb-cards.ts';

const file = JSON.parse(readFileSync('src/data/flashcards/verb-sets.json', 'utf8'));
const uses = verbUses(groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8'))));
const all = buildVerbCards(file, uses);
mkdirSync('public/data/flashcards/verbs', { recursive: true });
all.forEach((cards, i) => {
  const s = file.sets[i];
  writeFileSync(`public/data/flashcards/verbs/set-${s.n}.json`, JSON.stringify({ n: s.n, share: s.share, cards }) + '\n');
});
const flat = all.flat();
console.log(`${all.length} verb sets, ${flat.length} cards; ${flat.filter(c => c.hidden).length} hide a root letter`);
