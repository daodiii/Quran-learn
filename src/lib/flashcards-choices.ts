// src/lib/flashcards-choices.ts
// The three wrong meanings on a 4-choice flashcard. They come from words the learner has met (their current
// set and the ones before it), with the same part of speech, so a noun is never offered among verbs.
// When that is not enough (Set 1 has 3 verbs), the same part of speech from later sets, then the same broad
// kind of word, then any word. Two choices never share a meaning word, and a word that looks the same in
// Arabic as the answer (mā "what" and mā "not") is never offered. A seed keeps the choices stable.

export interface Option { k: string; ar: string; gloss: string }

// Words that only shape a gloss ("to say", "the worlds") and say nothing about its meaning.
const FILLER = new Set(['to', 'the', 'a', 'an', 'and', 'or', 'someone']);

export function meaningWords(gloss: string): Set<string> {
  const words = gloss.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^\p{L}]+/u);
  return new Set(words.filter(w => w && !FILLER.has(w)));
}

export const posOf = (k: string) => k.slice(k.lastIndexOf('|') + 1);

const KIND: Record<string, string> = {
  V: 'verb', N: 'noun', PN: 'noun', ADJ: 'noun', T: 'noun', LOC: 'noun',
  PRON: 'pronoun', DEM: 'pronoun', REL: 'pronoun',
};
const kindOf = (k: string) => KIND[posOf(k)] ?? 'small word';

/** mulberry32: a small seeded random number generator, so the same seed gives the same choices. */
export function random(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle<T>(list: T[], rnd: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The sets (1-based) a review loads: the sets its cards are in, plus the learner's current set and its two nearest
 * neighbours, earlier ones first, so the wrong choices have enough words to come from.
 */
export function setsToLoad(cardSets: number[], current: number, total: number): number[] {
  const near = [current, current - 1, current - 2, current + 1, current + 2].filter(n => n >= 1 && n <= total).slice(0, 3);
  return [...new Set([...cardSets, ...near])].sort((a, b) => a - b);
}

/** Three wrong choices for `answer`. `upTo` is the learner's current set (1-based); `sets` holds the loaded sets' cards, [] for the rest. */
export function wrongChoices(answer: Option, sets: Option[][], upTo: number, seed: number): Option[] {
  const rnd = random(seed);
  const met = sets.slice(0, upTo).flat();
  const later = sets.slice(upTo).flat();
  const pos = posOf(answer.k), kind = kindOf(answer.k);
  const pools = [
    met.filter(o => posOf(o.k) === pos),
    later.filter(o => posOf(o.k) === pos),
    met.filter(o => kindOf(o.k) === kind),
    later.filter(o => kindOf(o.k) === kind),
    met,
    later,
  ];
  const picked: Option[] = [];
  const taken = [answer];
  for (const pool of pools) {
    for (const o of shuffle(pool, rnd)) {
      if (picked.length === 3) return picked;
      const ok = taken.every(t => t.k !== o.k && t.ar !== o.ar &&
        ![...meaningWords(o.gloss)].some(w => meaningWords(t.gloss).has(w)));
      if (ok) { picked.push(o); taken.push(o); }
    }
  }
  return picked;
}

/** The four choices for a card, the answer among them, in a seeded order. */
export function choiceCard(answer: Option, sets: Option[][], upTo: number, seed: number): Option[] {
  return shuffle([answer, ...wrongChoices(answer, sets, upTo, seed)], random(seed ^ 0x9e3779b9));
}
