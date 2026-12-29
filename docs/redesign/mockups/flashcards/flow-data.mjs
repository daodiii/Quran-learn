// Writes flow-data.js from the real card files, so the mockup opens straight from disk. The Arabic, meanings, counts,
// ayahs and wrong choices are the site's own (the choices come from the same functions the review uses).
// usage (repo root): node docs/redesign/mockups/flashcards/flow-data.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { choiceCard } from '../../../../src/lib/flashcards-choices.ts';
import { apart, verbChoices, whenWho, wordHtml } from '../../../../src/lib/flashcards-verb-text.ts';
import { STAGES } from '../../../../src/lib/flashcards-stages.ts';

const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const sets = json('src/data/flashcards/sets.json');
const word = [1, 2, 3].map((n) => json(`public/data/flashcards/set-${n}.json`));
const verb = json('public/data/flashcards/verbs/set-1.json');
const verbSets = json('src/data/flashcards/verb-sets.json');

const lessonTitle = (id) => (readFileSync(`src/content/lessons/${id}.mdx`, 'utf8').match(/^title:\s*"?(.*?)"?\s*$/m) ?? [])[1];
const lessons = (ids) => ({ titles: ids.slice(0, 3).map(lessonTitle).filter(Boolean), more: Math.max(0, ids.length - 3) });

// Word cards: all of Set 1, each with its four choices twice (the second order is for a card that comes back).
const options = word.map((s) => s.cards.map((c) => ({ k: c.k, ar: c.ar, gloss: c.gloss })));
const pick = (c, seed) => choiceCard({ k: c.k, ar: c.ar, gloss: c.gloss }, options, 1, seed).map((o) => ({ text: o.gloss, right: o.k === c.k }));
const cards = word[0].cards.map((c, i) => ({
  k: c.k, ar: c.ar, tr: c.tr, gloss: c.gloss, more: c.more, kind: c.kind, root: c.root, count: c.count, twin: c.twin, ayah: c.ayah,
  lessons: lessons(c.lessons), options: pick(c, 11 + i), again: pick(c, 977 + i),
}));
const sumCounts = (from, to) => sets.sets.slice(from - 1, to).reduce((t, s) => t + s.words.reduce((a, w) => a + w.count, 0), 0);
const stages = STAGES.map((st) => ({ n: st.n, from: st.from, to: st.to, words: (st.to - st.from + 1) * sets.setSize, share: +((sumCounts(st.from, st.to) / sets.total) * 100).toFixed(1) }));

// Verb cards: Set 1. In its box a part shows on which side it joins the verb (as flashcards-verb-review.ts does).
const boxed = (parts, i) => {
  const p = parts[i], before = parts[i - 1]?.ar ?? '';
  if (p.role === 'front') return /[أإآ]/.test(p.ar) ? p.ar : `${p.ar}ـ`;
  if (p.role === 'end' || (p.role === 'attached' && i > 0)) return (/[اأإآدذرزوىٰ][\u064B-\u0652\u0670]*$/.test(before) ? '' : 'ـ') + p.ar;
  return p.ar;
};
const verbs = verb.cards.map((c, i) => ({
  k: c.k, en: c.en, tr: c.tr, count: c.count, html: wordHtml(c.parts), root: c.root, verbCount: c.verbCount, forms: c.forms, note: c.note, ayah: c.ayah,
  built: c.parts.map((p, j) => ({ ar: boxed(c.parts, j), role: p.role, en: c.built[j] })),
  family: c.family.map((r) => ({ en: r.en, count: r.count, me: r.k === c.k, apart: apart(r.ar), ar: r.ar, when: whenWho(r.k)[0].endsWith('.PASS') ? 'PASS' : whenWho(r.k)[0] })),
  lessons: lessons(c.lessons), options: verbChoices({ k: c.k, en: c.en }, c.pool, 31 + i).map((o) => ({ text: o.en, right: o.k === c.k })),
}));

// The hardest question to fit on a phone: the card whose four answers are longest, from all the sets.
const size = (list) => list.reduce((t, o) => t + o.text.length, 0), longest = (list) => list.reduce((a, b) => (size(b.options) > size(a.options) ? b : a));
const every = sets.sets.map((s) => json(`public/data/flashcards/set-${s.n}.json`).cards), everyOption = every.map((cs) => cs.map((c) => ({ k: c.k, ar: c.ar, gloss: c.gloss })));
const longWord = longest(every.flatMap((cs, n) => cs.map((c, i) => ({ ar: c.ar, set: n + 1, twin: c.twin, ayah: c.ayah, options: choiceCard({ k: c.k, ar: c.ar, gloss: c.gloss }, everyOption, n + 1, 11 + i).map((o) => ({ text: o.gloss, right: o.k === c.k })) }))));
const longTwin = longest(every.flatMap((cs, n) => cs.filter((c) => c.twin).map((c, i) => ({ ar: c.ar, set: n + 1, twin: true, ayah: c.ayah, options: choiceCard({ k: c.k, ar: c.ar, gloss: c.gloss }, everyOption, n + 1, 11 + i).map((o) => ({ text: o.gloss, right: o.k === c.k })) }))));
const longVerb = longest(verbSets.sets.flatMap((s) => json(`public/data/flashcards/verbs/set-${s.n}.json`).cards.map((c, i) => ({ html: wordHtml(c.parts), set: s.n, ayah: c.ayah, options: verbChoices({ k: c.k, en: c.en }, c.pool, 31 + i).map((o) => ({ text: o.en, right: o.k === c.k })) }))));

const out = {
  total: sets.total, setCount: sets.sets.length, shares: sets.sets.map((s) => s.share), stages, cards,
  set2: word[1].cards.map((c) => c.count), all: +((sumCounts(1, sets.sets.length) / sets.total) * 100).toFixed(1),
  verbTotal: verbSets.total, verbShare: verb.share, verbsInSet: new Set(verb.cards.map((c) => c.verb)).size, verbs, longWord, longTwin, longVerb,
};
writeFileSync(`${import.meta.dirname}/flow-data.js`, `// Made by flow-data.mjs from the card files. Do not edit.\nconst FLOW=${JSON.stringify(out)};\n`);
console.log('longest', longWord.set, longWord.options.map((o) => o.text), longVerb.set, longVerb.options.map((o) => o.text));
console.log('cards', cards.length, 'verbs', verbs.length, 'twins', cards.filter((c) => c.twin).map((c) => c.ar).join(' '));
