// Writes verb-deck-data.js from the real card files, so the mockup opens straight from disk.
// usage (repo root): node docs/redesign/mockups/flashcards/verb-deck-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const sets = Array.from({ length: 10 }, (_, i) => JSON.parse(readFileSync(`public/data/flashcards/verbs/set-${i + 1}.json`, 'utf8')));
const family = new Set(['قَالَ|V|IMPF|3MP', 'قَالَ|V|IMPV|2MS', 'عَلِمَ|V|IMPF|3MP', 'كَانَ|V|IMPF|3FS', 'آتَى|V|IMPV|2MP']);
const out = sets.map(s => ({ n: s.n, share: s.share, cards: s.cards.map(c => family.has(c.k) ? c : { k: c.k, ar: c.ar, tr: c.tr, count: c.count, parts: c.parts }) }));
writeFileSync(`${import.meta.dirname}/verb-deck-data.js`, `// Made by verb-deck-data.mjs from public/data/flashcards/verbs/. Do not edit.\nconst SETS=${JSON.stringify(out)};\n`);
