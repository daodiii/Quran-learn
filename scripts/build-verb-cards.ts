// scripts/build-verb-cards.ts
// Writes public/data/flashcards/verbs/set-<n>.json, the cards for each set in src/data/flashcards/verb-sets.json.
//   npm run flashcards:verbs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './lib/group-words.ts';
import { buildVerbCards } from './lib/verb-cards.ts';

const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const file = read('src/data/flashcards/verb-sets.json');
const words = groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8')));
// The lessons of a verb are the ones its word card links to.
const lessons = new Map<string, string[]>(read('src/data/flashcards/sets.json').sets.flatMap((s: { n: number }) =>
  read(`public/data/flashcards/set-${s.n}.json`).cards.map((c: { k: string; lessons: string[] }) => [c.k, c.lessons])));
const all = buildVerbCards(file, words, read('src/data/flashcards/verb-meanings.json'), read('src/data/flashcards/ayah-words.json'), v => lessons.get(v) ?? []);
mkdirSync('public/data/flashcards/verbs', { recursive: true });
all.forEach((cards, i) => {
  const s = file.sets[i];
  writeFileSync(`public/data/flashcards/verbs/set-${s.n}.json`, JSON.stringify({ n: s.n, share: s.share, cards }) + '\n');
});
const flat = all.flat();
console.log(`${all.length} verb sets, ${flat.length} cards; ${flat.filter(c => c.hidden).length} hide a root letter; ` +
  `no note yet: ${flat.filter(c => (c.hidden || c.parts.some(p => p.role === 'attached')) && !c.note).length}; ` +
  `example ayah without meanings: ${flat.filter(c => !c.ayah.en).length}`);
