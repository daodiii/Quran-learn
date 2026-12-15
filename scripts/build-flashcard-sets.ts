// scripts/build-flashcard-sets.ts
// Writes src/data/flashcards/sets.json: the numbered flashcard sets. Run on purpose only:
//   npx tsx scripts/build-flashcard-sets.ts [number of sets, default 10]
// Existing sets are kept as they are (frozen); only new sets are appended.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './lib/group-words.ts';
import { rankWords, makeSets, extendSets, type SetsFile } from './lib/flashcard-sets.ts';

const CORPUS = 'src/data/morphology/quranic-corpus-morphology-0.4.txt';
const OUT = 'src/data/flashcards/sets.json';
const want = Number(process.argv[2] ?? 10);

const words = groupWords(parseCorpusRows(readFileSync(CORPUS, 'utf8')));
const fresh = makeSets(rankWords(words), words.length, want);
const result = existsSync(OUT) ? extendSets(JSON.parse(readFileSync(OUT, 'utf8')) as SetsFile, fresh) : fresh;

mkdirSync('src/data/flashcards', { recursive: true });
writeFileSync(OUT, JSON.stringify(result, null, 1) + '\n');
const sum = (n: number) => result.sets.slice(0, n).flatMap(s => s.words).reduce((t, w) => t + w.count, 0);
console.log(`${result.sets.length} sets, ${words.length} words; Set 1 ${(100 * sum(1) / words.length).toFixed(1)}%, ` +
  `all ${(100 * sum(result.sets.length) / words.length).toFixed(1)}%`);
