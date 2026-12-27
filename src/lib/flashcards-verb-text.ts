// src/lib/flashcards-verb-text.ts
// What a verb form means in plain English ("they say"), made from the parts of its verb and a table of who and when, and the
// four choices on a verb card. A card key is <word card key>|<when>|<who>: قَالَ|V|IMPF|3MP.
import { random, shuffle } from './flashcards-choices.ts';

export interface VerbMeaning { en: string[]; it?: 'passive' | 'always' }   // [say, says, said, said] or ["be patient"]
export interface Meanings { verbs: Record<string, VerbMeaning>; phrases: Record<string, string>; notes: Record<string, string> }
export interface Choice { k: string; en: string }

export const whenWho = (k: string): [string, string] => { const p = k.split('|'); return [p[2], p[3]]; };
export const formKey = (verb: string, when: string, who: string) => `${verb}|${when}|${who}`;

// who: [subject, words added after the verb, words added after a command]
const WHO: Record<string, [string, string, string]> = {
  '3MS': ['he', '', ''], '3FS': ['she', '', ''], '3MP': ['they', '', ''], '3FP': ['they', ' (women, or things)', ''],
  '3MD': ['they two', '', ''], '3FD': ['they two', ' (women)', ''], '3D': ['they two', '', ''],
  '2MS': ['you', ' (one person)', ' (to one person)'], '2FS': ['you', ' (one woman)', ' (to one woman)'],
  '2MP': ['you all', '', ' (to a group)'], '2FP': ['you', ' (women)', ' (to women)'], '2D': ['you two', '', ' (to two people)'],
  '1S': ['I', '', ''], '1P': ['we', '', ''],
};

export function phrase(k: string, m: Meanings): string {
  if (m.phrases[k]) return m.phrases[k];
  const [when, who] = whenWho(k), verb = m.verbs[k.split('|').slice(0, 2).join('|')];
  if (!verb || !WHO[who]) throw new Error(`no English for ${k}`);
  const [subject, tail, order] = WHO[who], passive = when.endsWith('.PASS'), past = when.startsWith('PERF');
  const thing = (verb.it === 'always' || (verb.it === 'passive' && passive)) && /^3[MF]S$/.test(who);
  const s = thing ? 'it' : subject, end = thing && who === '3FS' ? ' (the “she” form)' : tail;
  const he = /^3[MF]S$/.test(who), one = he || who === '1S';
  const be = past ? (one ? 'was' : 'were') : he ? 'is' : who === '1S' ? 'am' : 'are';
  const [base, does, did, done] = verb.en, state = base.match(/^be(?: (.*))?$/);
  if (when === 'IMPV') return `${base}!${order}`;
  if (passive) {
    if (!done || done === '-') throw new Error(`no passive English for ${k}`);
    return `${s} ${be} ${done}${end}`;
  }
  if (state) return `${s} ${be}${state[1] ? ' ' + state[1] : ''}${end}`;
  return `${s} ${past ? did : he ? does : base}${end}`;
}

// "You are (one person)" and "she is" are spelled the same in the present.
const twins = (a: string, b: string) => {
  const [t, w] = whenWho(a), [u, x] = whenWho(b);
  return t === u && t.startsWith('IMPF') && w !== x && /^(2MS|3FS)$/.test(w) && /^(2MS|3FS)$/.test(x);
};

/** Wrong choices to pick from: other forms of the same verb. `clash` says that a form can be spelled like this card. */
export function choicePool(k: string, forms: string[], m: Meanings, clash: (other: string) => boolean): Choice[] {
  const verb = k.split('|').slice(0, 2).join('|'), [when, who] = whenWho(k), en = phrase(k, m);
  const fits = (list: string[]) => list.filter(o => o !== k && !twins(o, k) && !clash(o)).map(o => ({ k: o, en: phrase(o, m) }));
  const pool: Choice[] = [];
  const add = (list: Choice[], max: number) => { for (const o of list) if (max > 0 && o.en !== en && !pool.some(p => p.en === o.en)) { pool.push(o); max--; } };
  const real = fits(forms), otherWho = (o: Choice) => whenWho(o.k)[0] === when, otherWhen = (o: Choice) => whenWho(o.k)[1] === who;
  add(real.filter(otherWho), 4); add(real.filter(otherWhen), 3); add(real, 4);
  // Few forms in the Quran: the English of another who or when fills the gap. No Arabic is made for it.
  const filler = when === 'IMPV' ? [formKey(verb, when, who === '2MS' ? '2MP' : '2MS')] : ['3MP', '3MS', '2MP', '1P'].map(w => formKey(verb, when, w));
  if (!pool.some(otherWho)) add(fits(filler), 2);
  if (!pool.some(otherWhen)) add(fits([formKey(verb, when === 'PERF' ? 'IMPF' : when === 'IMPF' ? 'PERF' : 'IMPF', who)]), 1);
  if (pool.length < 3) add(fits(filler), 3 - pool.length);
  return pool;
}

/** Four choices, the answer among them: one with another who, one with another when, one free. The same seed gives the same four. */
export function verbChoices(answer: Choice, pool: Choice[], seed: number): Choice[] {
  const rnd = random(seed), [when, who] = whenWho(answer.k), picked = [answer];
  const take = (ok: (o: Choice) => boolean) => {
    const o = shuffle(pool, rnd).find(c => ok(c) && picked.every(p => p.en !== c.en && !twins(p.k, c.k)));
    if (o) picked.push(o);
  };
  take(o => whenWho(o.k)[0] === when);
  take(o => whenWho(o.k)[1] === who);
  while (picked.length < 4) { const n = picked.length; take(() => true); if (picked.length === n) break; }
  return shuffle(picked, random(seed ^ 0x9e3779b9));
}
