// scripts/lib/verb-cards.ts
// The verb deck: one card is one verb, one "when" and one "who" (yaqūlūna, "they say"). Everything written
// differently for the same three counts toward it: wa- in front, an object at the end, the endings after an and lam.
// Spec: "Release 3: Verb deck" in docs/superpowers/specs/2026-12-13-flashcards-design.md.
// A card key is the word deck's verb key plus when and who: "قَالَ|V|IMPF|3MP", "IMPF.PASS" for the passive.

import type { Affix, WordOccurrence, WordStem } from './group-words.ts';
import type { Ranked, SetsFile } from './flashcard-sets.ts';
import { analysisFieldsForStem } from './word-index.ts';
import { bwToArabicSurface, bwToTranslitSurface } from './bw-surface.ts';
import { ayahText, pickAyah, type AyahWords, type CardAyah } from './flashcard-cards.ts';
import { choicePool, phrase, type Choice, type Meanings } from '../../src/lib/flashcards-verb-text.ts';

export interface VerbUse {
  key: string; location: string;     // "2:79:7", "2:79"
  k: string; verb: string;           // card key; the word deck's key for the verb
  when: 'PERF' | 'IMPF' | 'IMPV'; passive: boolean; who: string;   // who: "3MP"; "you two" is always "2D"
  mood: string;                      // '' (plain present), 'SUBJ' (after an, lan) or 'JUS' (after lam)
  word: WordOccurrence; stem: WordStem;
  stemBw: string;                    // the verb itself: front letter, verb, and the endings the corpus leaves on it
  end: string;                       // the subject ending, when the corpus gives it its own row
  objects: Affix[]; emphatic: boolean;
}

const NO_GLOSSES = new Map<string, string>();
const PERSON = /^[123][MF]?[SDP]$/;

// The people whose ending is a row of its own in the corpus. For the others the first pronoun row is an object.
const HAS_ENDING: Record<VerbUse['when'], Set<string>> = {
  PERF: new Set(['1S', '1P', '2MS', '2FS', '2D', '2MP', '2FP', '3MD', '3FD', '3MP', '3FP']),
  IMPF: new Set(['2D', '2MP', '2FP', '3MD', '3FD', '3MP', '3FP']),
  IMPV: new Set(['2FS', '2D', '2MP', '2FP']),
};

// The corpus tags 13 words such as زِدْنَٰهُمْ (18:13, "We increased them") and لِنتَ (3:159, "you were gentle") as passive, because
// of their -i-. They are active: verbs with a weak middle letter take -i- there before an ending.
const wrongPassive = (s: WordStem, stemBw: string, when: string, who: string) =>
  when === 'PERF' && /^[12]/.test(who) && /^.[wy].$/.test(s.rootBw) && /^.~?i[^iy]?o?$/.test(stemBw) && s.formNo === 1;

export function verbUses(words: WordOccurrence[]): VerbUse[] {
  const out: VerbUse[] = [];
  for (const word of words) {
    const stem = word.stems.find(s => s.pos === 'V');
    if (!stem) continue;
    const f = stem.featureTokens;
    const when = f.find(t => t === 'PERF' || t === 'IMPF' || t === 'IMPV') as VerbUse['when'] | undefined;
    const tagged = f.find(t => PERSON.test(t));
    if (!when || !tagged) throw new Error(`${word.key}: a verb without a tense or a person`);
    const who = tagged.replace(/^2[MF]D$/, '2D');
    const before = word.prefixes.reduce((n, p) => n + p.formBw.length, 0);
    const after = word.suffixes.reduce((n, s) => n + s.formBw.length, 0);
    const stemBw = word.surfaceBw.slice(before, word.surfaceBw.length - after);
    const passive = f.includes('PASS') && !wrongPassive(stem, stemBw, when, who);
    const { lemma } = analysisFieldsForStem(stem, NO_GLOSSES);
    const verb = `${lemma}|V`;
    const objects = word.suffixes.filter(s => s.feature !== '+n:EMPH');
    const mine = [`PRON:${tagged}`, `PRON:${tagged[0]}${tagged.slice(-1)}`];
    const end = HAS_ENDING[when].has(who) && objects[0] && mine.includes(objects[0].feature) ? objects.shift()!.formBw : '';
    out.push({
      key: word.key, location: word.location, verb, k: `${verb}|${when}${passive ? '.PASS' : ''}|${who}`,
      when, passive, who, mood: (f.find(t => t.startsWith('MOOD:')) ?? '').slice(5), word, stem,
      stemBw, end,
      objects, emphatic: objects.length + (end ? 1 : 0) < word.suffixes.length,
    });
  }
  return out;
}

// Left out: the past form does not mean the past, so "when?" has no fair answer. laysa (is not), biʾsa, niʿma, ʿasā
// and tabāraka in every form; sāʾa, kafā and taʿālā only as "he" in the past; malakat
// ("what your right hands possess") as "she" in the past.
const LEFT_OUT_VERBS = new Set(['لَّيْسَ|V', 'بِئْسَ|V', 'عَسَى|V', 'نِعْمَ|V', 'تَبَارَكَ|V'].map(k => k.normalize('NFC')));
const LEFT_OUT_CARDS = new Set(['سَآءَ|V|PERF|3MS', 'كَفَىٰ|V|PERF|3MS', 'تَعَٰلَىٰ|V|PERF|3MS', 'مَلَكَتْ|V|PERF|3FS'].map(k => k.normalize('NFC')));
export const leftOut = (u: VerbUse) => LEFT_OUT_VERBS.has(u.verb) || LEFT_OUT_CARDS.has(u.k);

// Verb Sets 1 to this are live. Their cards and order never change.
export const SHIPPED_VERB_SETS = 10;

/** Most used first; ties by first place in the Quran. */
export function rankVerbs(uses: VerbUse[]): Ranked[] {
  const by = new Map<string, Ranked>();
  uses.forEach((u, i) => {
    if (leftOut(u)) return;
    const r = by.get(u.k);
    if (r) r.count++; else by.set(u.k, { k: u.k, count: 1, first: i });
  });
  return [...by.values()].sort((a, b) => b.count - a.count || a.first - b.first);
}

// ---------- the cards ----------
export type Role = 'attached' | 'front' | 'verb' | 'end';
export interface Part { ar: string; role: Role; is?: string }   // is: the corpus tag of an attached part
export interface FamilyRow { k: string; ar: string; en: string; count: number; parts?: Part[] }   // parts: only when something is attached
export interface VerbCard {
  k: string; verb: string; ar: string; tr: string; en: string; count: number; root: string | null; lessons: string[];
  parts: Part[];          // joined together they give `ar`
  hidden: boolean;        // a root letter is changed or gone, so the back needs a note
  plain: boolean;         // false when the only free-standing spelling is one used after a small word (تَكُونُوا۟)
  family: FamilyRow[];    // up to 8 most used forms of the verb, and this card's own form
  forms: number; verbCount: number;
  pool: Choice[];         // the wrong choices to pick from
  note: string | null;    // one line on a changed letter, a joined word, or a meaning to watch
  ayah: CardAyah;
}
export interface VerbContent extends Meanings { ayahs?: Record<string, string>; built?: Record<string, string[]> }

const FAMILY = 8;
const doubledStart = (bw: string) => /^.[aiuo]?~/.test(bw);
// A spelling the next word has changed: a stretched or shortened last vowel (تَرَىٰٓ, هَدَى), a helping -i (سَبِّحِ), a small
// mīm, -hum read as -humu, or a last letter left without its sign (نَكُن).
const changedByNext = (u: VerbUse) => {
  const bw = u.word.surfaceBw;
  return /[[\]]$/.test(bw) || /[hkt]umu$/.test(bw) || /\^(A@)?$/.test(bw) || /aY$/.test(bw) || /[^aiuoAwyY~`@.,]$/.test(bw)
    || (/i$/.test(bw) && !u.end && !u.objects.length && !/Yi$/.test(bw));
};
const attached = (u: VerbUse) => u.word.prefixes.length > 0 || u.objects.length > 0 || u.emphatic;

/** The spelling a card shows: always one that occurs in the Quran. Free-standing first, then the plain present (failing
 *  that, the full form after an and lan), then one the next word has not changed, then the most used. */
export function spelling(uses: VerbUse[]): VerbUse {
  const by = new Map<string, VerbUse[]>();
  for (const u of uses) by.set(u.word.surfaceBw, [...(by.get(u.word.surfaceBw) ?? []), u]);
  const cost = (l: VerbUse[]) => {
    const u = l[0], loose = attached(u) || doubledStart(u.word.surfaceBw);
    return [Number(loose), Math.min(...l.map(x => ['', 'SUBJ', 'JUS'].indexOf(x.mood))), Number(u.mood !== 'JUS' && changedByNext(u)), -l.length];
  };
  const best = [...by.values()].map(l => ({ l, c: cost(l) }))
    .sort((a, b) => a.c.map((n, i) => n - b.c[i]).find(d => d !== 0) ?? 0)[0].l;
  return best.find(x => !x.mood) ?? best[0];   // the same spelling can be plain in one place and not in another
}

/** Front letter, verb and ending, plus anything attached. The corpus marks the endings; two things are cut by rule: the
 *  front letter of the present, and the -t of "she" in the past. */
export function split(u: VerbUse): Part[] {
  let stem = u.stemBw, front = '', end = u.end;
  if (u.when === 'IMPF') {
    const m = stem.match(/^[ytn>&']~?[aiu]/);   // ~ when the word before doubles it
    if (!m) throw new Error(`${u.key}: no front letter in ${stem}`);
    front = m[0]; stem = stem.slice(front.length);
  }
  if (u.when === 'PERF' && u.who === '3FS') {
    const at = stem.match(/t[oiu]?$/);
    if (!at) throw new Error(`${u.key}: no -t in ${stem}`);
    end = at[0]; stem = stem.slice(0, -end.length);
  }
  const ar = bwToArabicSurface;
  const objects = u.word.suffixes.slice(u.end ? 1 : 0);
  return [
    ...u.word.prefixes.map(p => ({ ar: ar(p.formBw), role: 'attached' as const, is: p.feature })),
    ...(front ? [{ ar: ar(front), role: 'front' as const }] : []),
    { ar: ar(stem), role: 'verb' },
    ...(end ? [{ ar: ar(end), role: 'end' as const }] : []),
    ...objects.map(o => ({ ar: ar(o.formBw), role: 'attached' as const, is: o.feature })),
  ];
}

/** True when the verb part does not show every root letter in order (qul from q-w-l, yuḥibbu from ḥ-b-b). */
export function hidesRootLetter(u: VerbUse): boolean {
  let stem = u.when === 'IMPF' ? u.stemBw.slice(2) : u.stemBw;
  if (u.when === 'PERF' && u.who === '3FS') stem = stem.replace(/t[oiu]?$/, '');
  const letters = [...stem.replace(/[aiuo~`@^,.]/g, '').replace(/^\{/, '')];
  let from = 0;
  for (const r of u.stem.rootBw) {
    const at = letters.findIndex((c, i) => i >= from && (r === 'A' ? /['><&}|#]/.test(c) : c === r));
    if (at < 0) return true;
    from = at + 1;
  }
  return false;
}

// The alif after a plural wāw is written, not read (qālū); a hamza drawn on a line is a letter (yasʾalūna).
const translit = (bw: string) => bwToTranslitSurface(bw.replace(/A@/g, '').replace(/_#/g, '>'));

/** Where the form means just what the card says (0), where a plain "not" stands before it (1), or anywhere else (2). */
function plainness(u: VerbUse, words: WordOccurrence[], at: number): number {
  if (u.mood || u.word.prefixes.some(p => /^l:(IMPV|PRP)\+$/.test(p.feature))) return 2;
  let tier = 0;
  for (let d = 1; d <= 4; d++) {
    const w = words[at - d];
    if (!w || w.location !== u.location) break;
    for (const s of w.stems) {
      if (d === 1 && s.pos === 'PRO') return 2;
      if (s.pos === 'COND' || (s.pos === 'T' && s.lemmaBw.startsWith('<i*aA'))) return 2;
      if (u.when === 'IMPF' && s.pos === 'V' && s.lemmaBw === 'kaAna') return 2;
      if (d === 1 && s.pos === 'NEG') tier = 1;
    }
  }
  return tier;
}

export function buildVerbCards(file: SetsFile, words: WordOccurrence[], content: VerbContent, ayahWords: AyahWords,
  lessonsOf: (verb: string) => string[] = () => []): VerbCard[][] {
  const byCard = new Map<string, VerbUse[]>(), byVerb = new Map<string, Set<string>>();
  for (const u of verbUses(words)) {
    if (leftOut(u)) continue;
    byCard.set(u.k, [...(byCard.get(u.k) ?? []), u]);
    byVerb.set(u.verb, (byVerb.get(u.verb) ?? new Set()).add(u.k));
  }
  const place = new Map(words.map((w, i) => [w.key, i]));
  const lens = new Map<string, number>();
  for (const w of words) lens.set(w.location, (lens.get(w.location) ?? 0) + 1);
  const isNot = (ref: string, i: number) => words[place.get(`${ref}:${i + 1}`)!].stems.some(s => s.pos === 'NEG' || s.pos === 'PRO');
  const spellings = new Map([...byCard].map(([k, l]) => [k, new Set(l.filter(u => !attached(u)).map(u => u.word.surfaceBw))]));

  const row = (k: string): FamilyRow => {
    const u = spelling(byCard.get(k)!);
    return { k, ar: bwToArabicSurface(u.word.surfaceBw), en: phrase(k, content), count: byCard.get(k)!.length, ...(attached(u) && { parts: split(u) }) };
  };
  const example = (k: string, mine: VerbUse[], face: VerbUse): CardAyah => {
    const at = (u: VerbUse) => Number(u.key.split(':')[2]) - 1;
    const known = (u: VerbUse) => { const a = ayahWords[u.location]; return !!a && at(u) >= a.from && at(u) < a.from + a.en.length; };
    const named = content.ayahs?.[k];
    const pool = named ? mine.filter(u => u.location === named) : mine.filter(u => attached(face) || (!attached(u) && !doubledStart(u.word.surfaceBw)));
    if (!pool.length) throw new Error(`${k}: no example ayah${named ? ` in ${named}` : ''}`);
    const cost = (u: VerbUse) => [plainness(u, words, place.get(u.key)!), Number(u.word.surfaceBw !== face.word.surfaceBw && attached(face)), Number(!known(u))];
    const list = pool.map(u => ({ u, c: cost(u) })), less = (a: number[], b: number[]) => a.map((n, i) => n - b[i]).find(d => d) ?? 0;
    const best = [...list].sort((a, b) => less(a.c, b.c))[0].c;
    const pick = pickAyah(list.filter(x => !less(x.c, best)).map(({ u }) => [u.location, at(u)]), lens, isNot);
    const a = ayahWords[pick.ref];
    if (a && (pick.from < a.from || pick.to > a.from + a.en.length) && pick.at >= a.from && pick.at < a.from + a.en.length) {
      pick.from = a.from; pick.to = a.from + a.en.length;   // the part of a long ayah that has its meanings written
    }
    const whole = a && pick.from >= a.from && pick.to <= a.from + a.en.length;
    return { ...pick, words: ayahText(words, pick.ref).slice(pick.from, pick.to), en: whole ? a.en.slice(pick.from - a.from, pick.to - a.from) : null };
  };
  return file.sets.map(s => s.words.map(({ k, count }) => {
    const mine = byCard.get(k);
    if (!mine) throw new Error(`${k} is in a set but no longer counted`);
    const u = spelling(mine), all = [...byVerb.get(u.verb)!].sort((a, b) => byCard.get(b)!.length - byCard.get(a)!.length);
    const top = all.slice(0, FAMILY), shown = top.includes(k) ? top : [...top, k];
    const clash = (o: string) => [...(spellings.get(o) ?? [])].some(x => spellings.get(k)!.has(x));
    return {
      k, verb: u.verb, ar: bwToArabicSurface(u.word.surfaceBw), tr: translit(u.word.surfaceBw), en: phrase(k, content), count,
      root: analysisFieldsForStem(u.stem, NO_GLOSSES).root, lessons: lessonsOf(u.verb), parts: split(u), hidden: hidesRootLetter(u),
      plain: !(u.when === 'IMPF' && u.mood), family: shown.map(row),
      forms: all.length, verbCount: all.reduce((n, o) => n + byCard.get(o)!.length, 0),
      pool: choicePool(k, all.slice(0, 14), content, clash), note: content.notes[k] ?? null, ayah: example(k, mine, u),
    };
  }));
}
