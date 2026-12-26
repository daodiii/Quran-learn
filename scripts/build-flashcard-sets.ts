// scripts/build-flashcard-sets.ts
// Writes src/data/flashcards/sets.json: the numbered flashcard sets. Run on purpose only:
//   npx tsx scripts/build-flashcard-sets.ts [number of sets, default 50]
// Shipped sets keep their words and order (frozen); only their counts are refreshed. Later sets are built again.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './lib/group-words.ts';
import { rankWords, makeSets, extendSets, shippedFirst, SHIPPED, type SetsFile } from './lib/flashcard-sets.ts';

const CORPUS = 'src/data/morphology/quranic-corpus-morphology-0.4.txt';
const OUT = 'src/data/flashcards/sets.json';
const want = Number(process.argv[2] ?? 50);

const words = groupWords(parseCorpusRows(readFileSync(CORPUS, 'utf8')));
const existing = JSON.parse(readFileSync(OUT, 'utf8')) as SetsFile;
const live = existing.sets.slice(0, SHIPPED).flatMap(s => s.words.map(w => w.k));
const fresh = makeSets(shippedFirst(rankWords(words), live), words.length, want);
const result = extendSets(existing, fresh, SHIPPED);

writeFileSync(OUT, JSON.stringify(result, null, 1) + '\n');
const sum = (n: number) => result.sets.slice(0, n).flatMap(s => s.words).reduce((t, w) => t + w.count, 0);
console.log(`${result.sets.length} sets, ${words.length} words; Set 1 ${(100 * sum(1) / words.length).toFixed(1)}%, ` +
  `all ${(100 * sum(result.sets.length) / words.length).toFixed(1)}%`);
