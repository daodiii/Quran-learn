// scripts/build-verb-sets.ts
// Writes src/data/flashcards/verb-sets.json: the numbered sets of the verb deck. Run on purpose only:
//   npx tsx scripts/build-verb-sets.ts [number of sets, default 10]
// Not released yet, so SHIPPED is 0. After the release, shipped sets are frozen and new ones only go at the end.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { parseCorpusRows, groupWords } from './lib/group-words.ts';
import { extendSets, makeSets, shippedFirst, type SetsFile } from './lib/flashcard-sets.ts';
import { rankVerbs, verbUses, SHIPPED_VERB_SETS } from './lib/verb-cards.ts';

const OUT = 'src/data/flashcards/verb-sets.json';
const uses = verbUses(groupWords(parseCorpusRows(readFileSync('src/data/morphology/quranic-corpus-morphology-0.4.txt', 'utf8'))));
const existing: SetsFile | null = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
const live = (existing?.sets ?? []).slice(0, SHIPPED_VERB_SETS).flatMap(s => s.words.map(w => w.k));
const fresh = makeSets(shippedFirst(rankVerbs(uses), live), uses.length, Number(process.argv[2] ?? 10));
const result = existing ? extendSets(existing, fresh, SHIPPED_VERB_SETS) : fresh;
writeFileSync(OUT, JSON.stringify(result, null, 1) + '\n');
const all = result.sets.flatMap(s => s.words).reduce((n, w) => n + w.count, 0);
console.log(`${result.sets.length} verb sets, ${(100 * all / uses.length).toFixed(1)}% of ${uses.length} verb words`);
