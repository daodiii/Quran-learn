# Spec: Quran word flashcards

Status: approved 2026-12-13; open questions answered the same day. Plan: `tasks/flashcards-plan.md`. Branch `feat/flashcards-spec`.
Intent agreed with the owner in an interview on 2026-12-13.

## Objective

A flashcard area where learners build their Quran vocabulary on a schedule, so words stay
in their memory instead of fading.

- **Who:** any learner on the site, with or without the lessons. No account.
- **Why:** the site teaches words in lessons and lists them on the 200-words page and in the finder, but
  nothing brings a word back once it has been learned. Learners are sent to Anki or Memrise for that.
- **What success looks like:** a learner who reviews for a few minutes a day can work through the
  sets in order. The page shows what share of the Quran's words they now recognise, and the
  number is real (measured, not rounded up).

### User stories

1. As a new learner I open `/flashcards/`, press Start, and get Set 1: the 20 most common Quran words.
2. As a returning learner I see "12 words due today" and review them in a few minutes.
3. As a learner on a new phone I choose "I'm on Set 5". Sets 1–4 count as seen and go into light
   review, and new words start at Set 5.
4. As a teacher I send a class the link `/flashcards/set-5/` and everyone gets the same 20 words.
5. As a finder user, the words I saved in "My words" show up as cards, and the finder's review keeps working.

## What a "word" is

A card is one **corpus lemma**, the dictionary form. Every form counts toward it:
*qāla* covers *yaqūlu*, *qul* and *qālū*. A word of the Quran is counted once, under the lemma of
its last stem: *mimmā* (*min* + *mā*) and *innamā* count under *mā*. This rule produced every number below.

This is **not quite** how the [200 most-used words](/resources/200-most-used-words/) page counts.
That page also counts the letters that attach to a word (*wa-* "and", *bi-*, *li-*, *fa-*, *al-* "the")
and pronouns such as *hum* as words of their own, and picks 40 small words, 80 verbs and 80 nouns.
Both arrive at about 62% for 200 words, but the lists differ. (Corrected 2026-12-13: an earlier draft
said the two used the same definition.) Owner decision 6: the 200-words page stays as it is.

The key is the lemma plus its part of speech, as the Quranic Arabic Corpus marks it. The relative
*mā* and the negative *mā* are two cards because they mean different things.

### Measured coverage

Counted from `src/data/morphology/quranic-corpus-morphology-0.4.txt` on 2026-12-13. A word counts
once, under the lemma of its stem. Total: 77,429 words.

The corpus gives no lemma to pronouns: 3,307 words (*huwa* "he" 481 times, *hum*, *antum*, *naḥnu*, and
words whose stem is a pronoun). They are grouped by person, gender and number as the corpus tags them (3MS he, 3MP they, 2MP you all…), which
covers 77,399 of the 77,429 words with 5,149 cards in all. (Corrected 2026-12-13: the first draft left the
pronouns out, so *huwa* and *hum* were missing from Set 1 and every number below was a little low.)

| Most common cards | Share of the Quran's words |
|---|---|
| 20 (Set 1) | 32.7% |
| 100 (Sets 1–5) | 56.6% |
| 200 (Sets 1–10) | 66.7% |
| 500 | 79.9% |
| 1,000 | 88.3% |

Share per set, Sets 1–10: 32.7, 9.9, 6.4, 4.3, 3.4, 2.6, 2.2, 2.0, 1.8, 1.6%.

**Merged pairs (owner, 2026-12-13):** five words the corpus splits by tag are one card each: *man* (who / whoever),
*illā* (except), *yawm* (day), *baʿd* (after) and *ʿalīm* (all-knowing). See `MERGES` in `scripts/lib/flashcard-sets.ts`.
This raised every number above slightly (Set 1 was 32.3%, 200 words 66.3%). The look-alikes *mā* (4 cards) and *lā*
(2 cards) stay separate; their cards show the ayah line on the front. The *mā* that only occurs inside *innamā*
shows as إِنَّمَا.

### What the card shows (set in T2, 2026-12-13)

- **Meaning:** the finder's plain meaning (`public/data/finder-layer.json`, the part before the colon), so cards
  and finder agree. Pronoun cards have no finder entry and use the word-lookup gloss for now ("he, it (3rd masc
  sing)"), to be rewritten in plain words during the gloss check.
- **Face:** verbs show the "he did" form as the Quran writes it; nouns show a Quran form with the same letters as
  the dictionary form, the -u form when there is one, *al-* allowed; never wa-/bi- or endings attached.
- **Example ayah:** a place where the word is written like the face, then the shortest such ayah.
- **Lessons:** a lesson counts when it lists one of the word's written forms, vowels included.

## Decks and sets

- **Fixed numbered sets of 20 words**, in frequency order. Set 1 holds the 20 most common lemmas.
  "Set 5" must mean the same 20 words on every device, forever.
- So sets are **frozen**: a script generates `src/data/flashcards/sets.json` once, and the file is
  committed. Ties in count are broken by first appearance in the Quran (surah, ayah, word). A test
  fails if any existing set's members or order change. New sets can only be **added at the end**.
- Sets are grouped into **stages** by coverage, for example "Stage 1: Sets 1–5, more than half the
  Quran's words". (The site already uses "Level 1–5" for the course, so these must not be called
  levels. Owner decision 1: they are called Stages.)
- **v1 ships Sets 1–10 (200 words, 66.7%).** Later releases add sets up to 1,000 words (88.3%),
  each batch after its glosses have been checked.
- Each set has its own page: `/flashcards/set-<n>/`. Opening one starts that set.

## Cards

Front: the word in Arabic (Hafs font), with a play button once audio exists.

Back:
- meaning in plain English (one short gloss)
- transliteration
- root, linked to the finder (when it has one: 15 of the 20 Set 1 words are small words or
  pronouns with no root)
- one short ayah where the word appears, with the word highlighted, its reference, and the
  existing ayah-audio button (everyayah, Alafasy). **Every card needs one.** The word-by-word
  data the site ships today covers only the first 5 ayahs of 38 surahs, and 9 of Set 1's 20 words
  have no example there. The build needs the full Quran text (Tanzil, as the lessons use) and
  picks the shortest ayah that contains the word.
- how many times it appears in the Quran
- the lessons it appears in, when it does (from `src/data/vocab/lessons.json`)

### Card types get harder as a word gets stronger

| Word strength | Card type |
|---|---|
| New / weak | Pick the meaning from 4 choices |
| Getting there | Flip and judge yourself: "I knew it" / "Not yet" |
| Strong | Audio only: hear the word, then flip and judge yourself (once per-word audio exists, owner decision 2) |

Wrong choices on the 4-choice cards come from **other words in the learner's current or earlier sets**
with the same part of speech, so a noun is never offered among verbs. Set 1 has only 3 verbs and
3 nouns, so this cannot always fill 3 wrong choices. Fallback, in order: the same part of speech from
the next sets; then any word from the learner's sets.

Two choices may never share a meaning word: "not" and "not, no", or "that" and "that, to", must not
appear together. The check compares the separate words of each gloss, not the whole gloss. Words with
the same Arabic face (*mā* "what" and *mā* "not") never appear on the same card.

No typing in Arabic.

## Schedule (proposal)

Extend the finder's five-box ladder (Leitner) to seven boxes. Knew it → up one box. Not yet →
back to box 1. The box decides both when the word comes back and which card type it gets.

| Box | Comes back after | Card type |
|---|---|---|
| 1 | 10 minutes | 4 choices |
| 2 | 1 day | 4 choices |
| 3 | 3 days | Flip |
| 4 | 7 days | Flip |
| 5 | 14 days | Flip |
| 6 | 30 days | Audio only (flip until audio exists) |
| 7 | 60 days | Audio only (flip until audio exists) |

Why not FSRS (the smarter model Anki now uses) for v1: it needs a learner's review history to tune
itself, it hides why a word came back, and the box ladder is already on the site and tested. The
scheduling sits behind one function, so FSRS can replace it later without touching the cards.

A day's session: every word that is due, then up to **10 new words** from the next unfinished set.
A "Done for today" screen appears when nothing is due.

## Progress (quiet)

- "12 words due today" on `/flashcards/`, and a small line on the home page when words are due
  (owner decision 4).
- A progress bar for each set and each stage.
- "You know 140 words. That is about 58% of the Quran's words." A word counts as known at box 4
  or higher. The percentage is the sum of the measured counts of known lemmas divided by 77,429.
- No streaks, points, badges or leaderboards.

## Storage and new devices

- Everything is saved on the device (localStorage, new key `qg-flashcards`, versioned like the
  finder's). There are no accounts and no syncing.
- **"I'm on Set N"**: the words in Sets 1 to N−1 start in box 3 (flip cards, light review), and
  new words come from Set N.
- If saving fails, the session still works, and a line says progress will not be kept (same
  wording style as the finder).
- **Finder "My words" moves in:** on first visit, saved finder words that map to a lemma become
  cards in a "My words" deck and keep their box. Words that do not map stay in the finder list.
  The finder's own review keeps working until the owner chooses to retire it. Nothing a learner
  saved is lost.
- The privacy page lists the new storage key.

## Tech stack

Astro static site (`astro build` + Pagefind), TypeScript, Vercel. No new dependencies.

- Card data is generated on purpose by a script (`npm run flashcards:data`, like `home:data`) from the corpus
  file and the existing glosses (`public/data/word-lookup.json`, `verb-forms.json`, `lessons.json`) into one
  small committed JSON file per set, so a set page loads only its 20 words. Tests guard it.
- The review screen is a client-side script, like `src/scripts/finder.ts`.
- Ayah text for the example verse is rebuilt from the corpus file (Tanzil Uthmani, split into words), the
  way `scripts/check-verse-text.ts` reads it. Nothing is fetched.

## Commands

```
Build:            npm run build
Preview (prod):   npm run preview -- --port 4321          (launch.json "app")
Unit tests:       npx tsx --test src/lib/flashcards*.test.ts scripts/lib/flashcard-sets.test.ts
                  (added to "test:site" in package.json)
Existing suites:  npm run test:lookup && npm run test:site
E2E:              npx playwright test tests/flashcards.spec.ts --reporter=line
Generate sets:    npx tsx scripts/build-flashcard-sets.ts   (writes src/data/flashcards/sets.json, run on purpose only)
```

## Project structure

```
scripts/build-flashcard-sets.ts       one-off set generator (frozen output)
scripts/lib/flashcard-sets.ts(+test)  lemma counting, tie-breaks, set slicing
src/data/flashcards/sets.json         frozen set membership (committed)
scripts/build-flashcard-cards.ts      card data generator (+ scripts/lib/flashcard-cards.ts, test)
public/data/flashcards/set-<n>.json   card data per set (generated, committed)
src/lib/flashcards-schedule.ts(+test) boxes, gaps, card-type choice, "I'm on Set N"
src/lib/flashcards-store.ts(+test)    localStorage read/write, finder migration
src/lib/flashcards-choices.ts(+test)  wrong choices for 4-choice cards
src/scripts/flashcards-home.ts        home page: Today block, bar colours, My words
src/scripts/flashcards-review.ts      review screen (today's session or one set)
src/pages/flashcards/review.astro     today's review
src/pages/flashcards/index.astro      home: due today, stages, sets, progress
src/pages/flashcards/set-[n].astro    one set
tests/flashcards.spec.ts              Playwright
```

## Code style

Follow `src/lib/finder-saved.ts`: pure functions that take `now`, plain data, a short header
comment that says what the file is for, and no classes.

```ts
export function answer(list: Card[], k: string, knew: boolean, now: number): Card[] {
  return list.map(c => {
    if (c.k !== k) return c;
    const box = knew ? Math.min(c.box + 1, GAPS.length - 1) : 0;
    return { ...c, box, due: now + GAPS[box] };
  });
}
```

Site copy is plain, easy English (owner rule).

## Testing strategy

- **Unit (node:test via tsx):** set generation is deterministic; frozen sets do not change; coverage
  numbers match the table above; schedule moves and card types; "I'm on Set N" seeding; distractors
  keep the part of speech and never repeat a gloss; storage parse and version guard; finder migration.
- **E2E (Playwright, headless, against `npm run preview`):** start Set 1, answer cards of all
  three types, reload and keep progress; open `/flashcards/set-5/` directly; "I'm on Set 5" on an
  empty browser; storage blocked → session still works; finder "My words" still works.
- **Accessibility:** cards work by keyboard (Space flips, 1–4 pick, J/K or arrows judge), focus is
  visible, Arabic has `lang="ar" dir="rtl"`, and buttons have names.
- About 85 Playwright specs already fail on origin/main (see memory). Only new failures count.

## Boundaries

- **Always:** keep sets frozen; take counts and glosses only from the corpus and the curated gloss
  files, never invented Arabic; work in a worktree; build mockups before the real page.
- **Ask first:** any per-word audio source (new third-party host, licence, privacy-page line);
  changing or retiring the finder's review; any new dependency. (The nav item and home-page line were
  approved on 2026-12-13.)
- **Never:** reorder or edit a shipped set; add streaks, points or leaderboards; require an account;
  lose a learner's saved finder words.

## Success criteria

1. `/flashcards/` and `/flashcards/set-1/` through `/set-10/` build, and each set has exactly 20 lemmas.
2. Sets 1–10 cover 66.7% of the Quran's words, and the page states this.
3. A learner can review all three card types by mouse, touch and keyboard.
4. Progress survives a reload. "I'm on Set N" works on an empty browser.
5. Every word saved in the finder before the release is still there afterwards.
6. Each of the 200 v1 glosses has been checked by a person (owner or reviewer sign-off in the PR).
7. The new unit and E2E tests pass, with no new failures in the existing suites.

## Design direction

Owner picked **B Quran meter** on 2026-12-13 (`docs/redesign/mockups/flashcards/b-meter.html`): the home page leads
with one bar for all 77,429 words of the Quran, cut into sets by the share each covers, and review is one card that turns over.

## Owner decisions on the open questions (2026-12-13)

1. **Groups are called Stages** ("Stage 1: Sets 1–5"), with numbered sets inside. Never "Level", which the course uses.
2. **Per-word audio comes after launch.** I look for a source later (licence and privacy-page line first). Until then
   boxes 6–7 use flip cards with the ayah audio on the back.
3. **Sets of 20 words.**
4. **A "Flashcards" item in the main nav and footer, and a "N words due" line on the home page** (shown only when
   something is due).
5. **The finder's review stays** until flashcards is live. After that it links to flashcards. Nothing is removed before
   its replacement works.
6. **Attached letters (*wa-*, *al-*, *bi-*, *li-*, *fa-*) stay with the lessons.** No Set 0. The 200-words page is not
   re-counted.
7. **Look-alike words stay separate cards** and never appear as choices on the same card (rule under Cards).
8. **Glosses:** I check all 200 against the corpus, and the owner signs off on the list before release.

Ayah text: the example ayahs come from the Tanzil Uthmani text inside the corpus file, which the lesson checks
already use, so no fetch is needed.

## Next release: verb deck (owner, 2026-12-13)

After the 200-word deck ships, a second deck teaches verbs in every tense, so learners see how the language
works. Most common Quran verbs first, in numbered sets like the words. Mockup: `docs/redesign/mockups/flashcards/verbs.html`.

- **Front:** one real form from the Quran (for example يَقُولُونَ), its front and end letters coloured, in a line of
  its ayah. The learner picks who and when from 4 choices ("they are saying").
- **Back:** how the form is built (يَـ present, the verb, ـونَ they), the verb's family with Quran counts (past,
  present, command, passive), and the full ayah.
- It gets its own spec section and plan once v1 is out. It reuses the schedule, store and review screen.

## Release 2: Sets 11–50 (plan approved by the owner 2026-12-26)

**Goal:** 1,000 words in 50 sets, 89.2% of the Quran's words (the live 200 words cover 66.7%). It comes before the verb deck.

### Words that join

One spelling is one card unless the meanings really differ. The full list is in
`2026-12-26-flashcards-joins.md`. Joining happens before the new sets freeze, because a join found later would move
every word after it.

- Sets 1–10 keep their words and order. Their counts and shares are refreshed, since joined uses now count.
- After Set 10, words are ranked by their joined count. Five new words are more common than word 200
  (*bayyina, qalīl, ākhar, kathīr, ayy*) but go in Set 11, because shipped sets never change.

| Cards | Before joining | After joining |
|---|---|---|
| 20 (Set 1) | 32.7% | 32.8% |
| 200 (Sets 1–10) | 66.7% | 67.6% |
| 500 (Sets 1–25) | 79.9% | 81.1% |
| 1,000 (Sets 1–50) | 88.3% | 89.2% |
| 1,500 (not planned) | 92.2% | 92.8% |

### Stages

| Stage | Sets | Share when done |
|---|---|---|
| 1 | 1–5 | 57.0% |
| 2 | 6–10 | 67.6% |
| 3 | 11–20 | 78.1% |
| 4 | 21–30 | 83.4% |
| 5 | 31–40 | 86.8% |
| 6 | 41–50 | 89.2% |

### Rules that change

- **Opening a set gives all of its new words** (live since 2026-12-26). The daily review still adds up to 10 a day.
- **The review loads only the sets it needs:** the sets of today's cards, plus enough nearby sets for the wrong choices.
- **Saved progress follows a joined or newly added word.** A saved key that joined another word moves to that word's
  card. A word in "My words" that is now in a set moves to the set. When both exist, the stronger box wins. Nothing is lost.
- **The bar shows stages first.** Sets 31–50 are 0.2–0.4% each, too thin to see or tap.

- **Home page: layout E.** Today across the page, six stage buttons, and the sets of one stage as tiles. Without
  JavaScript all six stages are open.
- **Every word of the example ayah has its meaning under it** on the back of the card (owner, 2026-12-26). They are word
  meanings, not a translation, and the caption says "word by word".

### Success criteria

1. 50 set pages build, 20 words each, no word twice, and the FROZEN hash of Sets 1–10 is unchanged.
2. The page says 89.2%, and a test recounts it from the corpus.
3. All 800 new meanings are checked, and the owner has signed off.
4. No card face starts with a doubled letter, carries a recitation mark, or shows a digit.
5. A learner with saved progress on every kind of old key loses nothing (tested).
6. A first review loads at most 5 set files, not 50.
7. No word of an example ayah is without a meaning (tested).

## Release 3: Verb deck (plan approved by the owner 2026-12-27)

**Goal:** a second deck of 200 cards in 10 sets that teaches learners to read who does a verb and when. It builds on the
owner's decision of 2026-12-13 ("Next release: verb deck" above) and the mockup `verbs.html`. Plan and tasks: the Release 3
sections of `tasks/flashcards-plan.md` and `tasks/flashcards-todo.md` (V1 to V14).

**Who it is for:** someone who has met the common verbs in the word deck. All 92 verbs in these 200 cards are already in word
Sets 1–50, and the verbs of verb Set 1 are all in word Sets 1–4. So the verb deck teaches the forms, not new vocabulary.

### What the corpus shows (measured 2026-12-27)

Counted from `src/data/morphology/quranic-corpus-morphology-0.4.txt`. One verb word is one word of the Quran that contains a verb.

| | Count |
|---|---|
| Verb words | 19,356 (25.0% of the Quran's 77,429 words) |
| Verbs | 1,464 (the corpus has 1,475 entries; 11 verbs are entered twice) |
| Different written words | 8,266 (5,771 of them occur once) |
| Verb + when + who ("a card", below) | 4,651 |

| When | Active | Passive | Together |
|---|---|---|---|
| Past | 8,529 | 621 | 9,150 |
| Present | 7,824 | 506 | 8,330 |
| Command | 1,876 | none | 1,876 |

| Who | Verb words | Who | Verb words |
|---|---|---|---|
| he | 6,660 | I | 573 |
| they | 4,398 | they (women) | 87 |
| you all | 2,800 | they two | 84 |
| we | 1,860 | you two | 73 |
| you (one person) | 1,685 | you (one woman) | 38 |
| she | 1,080 | you (women) | 18 |

**Attached parts.** 5,190 verb words have something in front, 3,346 have an object pronoun at the end ("him", "you"), and 1,107 have both.
11,893 have neither, and no added *-nna*. In front: *wa-* 2,921, *fa-* 1,497, *la-* "surely" 361, *li-* "in order to" 313,
*a-* (a question) 178, *sa-* "will" 119, *li-* "let" 78. The strengthening *-nna* is on 243.

**The present after small words.** 1,330 present verbs are in the form used after words like *an* and *lan*, and 1,418 in the form used after
words like *lam*. 5,582 are plain. 1,979 present verbs come right after a "not" word. 350 of those are *lam* with its own
verb form, which makes the meaning past.

**Look-alikes.** 41 written forms stand for more than one card, 227 verb words in all. In 40 of the 41 it is the same verb with a different
who or when, and 29 of those are "you (one person)" against "she" (تَكُونُ).

**Regular and irregular.** 8,030 verb words come from roots with three plain letters. The other 11,326 are irregular in at least one way (some in two):

| Root | Verb words |
|---|---|
| weak middle letter (*q-w-l*) | 5,162 |
| weak last letter (*h-d-y*) | 3,481 |
| hamza (*ʾ-m-n*) | 2,955 |
| weak first letter (*w-ʿ-d*) | 1,003 |
| doubled (*ḍ-l-l*) | 945 |
| four letters | 15 |

**Splitting a form.** Of the 4,638 cards in the first count, 3,087 occur with nothing attached, and all of them cut cleanly into front letter, verb
and ending. The verb part shows every root letter in 2,115 of them. In 972 a root letter is changed or gone, which needs a note. The other 1,551 occur only
with something attached. In the 200 cards of this release the numbers are 112, 81 and 7.

### One card

**A card is one verb, one "when" and one "who"**: *yaqūlūna*, "they say". Everything written differently for that same verb, when and who counts
towards it: *wa-yaqūlūna*, *yaqūlūnahu*, and *yaqūlū* after *an* or *lam*. Counting written words instead would need 1,000 cards to
reach 53.1% of verb words, and many would differ only by *wa-*. One card per verb with all its forms would put 25 forms on the
*qāla* card, with nothing to ask in one question.

Passive is its own card. The corpus tags "you two" in three ways (man, woman, either); they are one "who". "They two" keeps its two spellings apart.

**Left out,** because their past form does not mean the past, so "when?" has no fair answer:

- the verbs *laysa* (is not), *biʾsa* (how bad), *niʿma* (how good), *ʿasā* (perhaps) and *tabāraka* (blessed is)
- three single forms: *kafā* (enough is), *sāʾa* (how evil is) and *taʿālā* (high above is). Their other forms stay.
- *malakat* (15 uses): nearly always "what your right hands possess", which is about now (settled in V7). *taqtulūna* took its place at the end of Set 10.

The list is 262 verb words. 19,094 are left, in 4,635 cards. Shares below are still of all 19,356, so they are not flattered.

**Corrected:** the corpus tags 13 active words such as *zidnā* ("We increased") and *mittum* ("you died") as passive. They are counted as active here.

**Correction to the mockup.** It gives *yaqūlūna* 102 uses and *yaqūlu* 67. Those are the plain forms only. With the forms after *an* and *lam* the
cards have 119 and 74. It also says *qāla* has 113 written forms; this count finds 109. The build uses the numbers here.

### Sets

Ranked by how often the card's form is used, ties by first place in the Quran, 20 to a set: the same rule as the words.

| Verb sets | Share of verb words | Verbs met | Rarest card |
|---|---|---|---|
| 1 | 19.9% | 11 | 83 uses |
| 1–2 | 26.4% | 21 | 44 |
| 1–5 | 35.3% | 49 | 22 |
| **1–10** | **44.5%** | **92** | **14** |
| 1–15 | 50.7% | 131 | 10 |
| 1–20 | 55.3% | 164 | 8 |
| 1–50 | 71.9% | 376 | 3 |

**Ship 10 sets, 200 cards.** The next five sets together would add 6.2 points. More sets can be added at the end later.

The 200 cards hold 77 past, 93 present, 22 command, 4 past passive and 4 present passive. They use 23 of the 49 "who and when" patterns in the
Quran, and those 23 patterns cover 18,927 verb words (97.8%). A learner who knows the 200 has met nearly every ending and front
letter they will see, on verbs outside the deck too.

**Order by form, not by verb.** The other choice is to teach *qāla* with all its forms, then *kāna*, and so on. With the same 200 cards, Set 1 would then hold
2 verbs and cover 14.4% instead of 19.9%. It would also block growth: a new form of *qāla* would belong in a set that is already
frozen. The cost of ordering by form is that 50 of the 92 verbs have only one card. The family table on the back shows their other forms.

**Frozen** like the words: `src/data/flashcards/verb-sets.json`, a hash test, and a generator that only adds at the end. Nothing in this
release may change `sets.json`, `set-<n>.json` or `ayah-words.json` entries that word cards use.

### Front

As in the mockup: "Verbs · Set 1", the form in large letters with its front and end letters coloured **and** underlined (colour is never the only
signal), the form inside a line of its ayah, and "Who is doing it, and when?"

- **The ayah line is always there, in Arabic only.** The meanings under the words appear on the back, since here they would give the answer away. The line settles the look-alikes. Seven of the 200 cards are "you (one person)" or "she" in the present,
  which are spelled the same.
- **The spelling shown is one that occurs in the Quran.** 193 of the 200 have a place with nothing attached, and the most common of those
  that the next word has not changed is used (تَرَىٰ, not تَرَىٰٓ). The
  other 7 never stand alone in the Quran, so the card shows the most common real spelling with its attached part in grey (رَزَقْنَٰهُمْ, وَءَاتُوا۟),
  and the back names that part.
- Three *kāna* cards ("you all are", "I am", "we are") have no plain present standing alone. They show the real form (تَكُونُوا۟) and a note on what changed it.

### The four choices

All four are the same verb in English, so the learner has to read the form: "they say", "he says", "they said", "say! (to a group)".

- One wrong choice has the same "when" and another "who". One has the same "who" and another "when". The third is any other form of the verb.
- They come from the forms the verb has in the Quran. Three cards (*yashʿurūna*, *sakhkhara*, *yafqahūna*) have fewer than three other forms; there
  the English of another "who" fills the gap. No Arabic is made up for it.
- "You (one person)" and "she" in the present are never offered together, nor any two meanings that one spelling can have.
- No two choices read the same in English ("they put" is both past and present).

**English wording.** Present is "they say", not "they are saying" as in the mockup. It fits every verb ("he knows", never "he is knowing") and
it is how Sahih International usually puts it. "They are putting" is used only where the past reads the same.

### Back

1. The meaning, the form and its transliteration: "they say, *yaqūlūna*".
2. **How it is built:** front letter, verb, ending, each with a few plain words. The corpus marks almost every ending as its own
   part. Two things are cut by rule: the front letter of the present, and the *-t* of "she" in the past (6 cards). The split is clean on all 193 cards with nothing attached (94 have a front letter, 103 an ending, and 43 have neither: "he" in the past and the command to one person).
3. **A one-line note when a root letter is changed or gone:** on 81 of the 193, such as *qul*, where the *w* of *q-w-l* has dropped out. The other 112 show all their
   root letters. The 81 are 71 with *w* or *y*, 5 with a hamza, 4 doubled and 1 where two *n*s join. The 7 attached cards are read by hand.
4. **The verb's family:** up to 8 forms with their counts, most common first, grouped past, present, command, passive, with this card's row
   marked (added at the end for the 8 cards that rank lower). Eight rows cover 91.9% of the uses of these 92 verbs. A line gives how many forms there are in all.
5. The ayah with a meaning under every word, "Listen", a link to the root in the finder, and the verb's lessons, as on the word card.

### Example ayahs

Choose in this order: a place where the form means what the card says (not after *lam*, *lan*, "if" or *kāna*); then a place after plain *lā* or *mā* ("they do
**not** perceive"); then any place, with a note. 190 cards have the first kind, 6 the second and 4 the third. Among equals, an ayah that already has word
meanings comes first, then the shortest.
20 cards have an ayah picked by hand in V7.

### Meanings to write and check

| What | How much |
|---|---|
| English parts of each verb (say, says, said, was said) | 92 verbs |
| Phrases made from those parts by rule, all read once | 693 rows (685 in the families, 8 added) |
| Notes on changed root letters | 81, plus 7 cards with an attached part |
| Word meanings for new example ayahs | 93 ayahs, 849 words (the other cards can use an ayah that has them already) |

Quran.com is the reference, Sahih International first. Doubts are settled there, and the translation is not copied. Cards say "Allah".
No scholar has checked the meanings, as with the word deck.

### Review and schedule

- **Its own review,** at `/flashcards/verbs/review/`. The words ask "what does it mean?" and the verbs ask "who and when?". Learners who never open the verb
  deck see no change in their daily review.
- **Same seven boxes and the same card types** (4 choices, then flip).
- **Up to 5 new verb cards a day,** counted apart from the 10 new words. The backs are longer, and many learners will do both. Opening a set
  gives all 20 at once, as with the words.
- "Start at Set N" works as it does for words.

### Saved progress

- **Key of a card:** the word deck's verb key, then when and who: `قَالَ|V|IMPF|3MP`, or `IMPF.PASS` for passive.
- **Its own storage key, `qg-flashcards-verbs`,** with the same shape and version rule as `qg-flashcards`. A new field inside `qg-flashcards` would be lost: the
  live code drops fields it does not know when it saves (tested), so a tab left open from before the release would erase it. Raising the version
  would make that old tab treat the word progress as empty and write over it. Putting verb keys among the word cards would show them as due words
  there and raise the "words you know" number.
- The verb pages read the word progress only to suggest when to start. They never write it.
- **Verbs have their own number:** "You know 40 verb forms. They make up 26% of the verbs in the Quran." It is never added to the word share, because verbs are
  already counted there: 16,798 of the 19,356 verb words belong to the 1,000 words.
- The privacy page and the key list in `src/lib/progress.ts` name the new key.

### Where it lives

- `/flashcards/` and `/flashcards/verbs/` share a two-part switch at the top, **Words | Verbs**, made of plain links. The word page stays layout E.
- `/flashcards/verbs/`: today's verbs, the who-and-when table (home B, picked by the owner), and 10 set tiles. `/flashcards/verbs/set-<n>/` lists the 20 forms and starts the set.
- The page says "Good to start after word Set 4". Nothing is locked.
- The home page line counts both: "12 words and 4 verb forms are due today". The main menu does not change.
- The mockup covers only the card. The new screens are shown as mockups before they are built (V1).

### Commands, structure, style and tests

As in the sections above. New files:

```
scripts/lib/verb-cards.ts(+test)            counting, ranking, spelling shown, split, family, example ayah
scripts/build-verb-sets.ts                  writes src/data/flashcards/verb-sets.json (frozen, run on purpose)
scripts/build-verb-cards.ts                 writes public/data/flashcards/verbs/set-<n>.json
src/data/flashcards/verb-meanings.json      English parts, notes and exceptions
src/lib/flashcards-verb-text.ts(+test)      "they say" from parts + who + when; the four choices
src/lib/flashcards-verb-store.ts(+test)     qg-flashcards-verbs
src/pages/flashcards/verbs/                 index, review, set-[n]
tests/flashcards-verbs.spec.ts              Playwright
```

New word meanings go into `ayah-words.json` as new entries. Existing entries keep their text.

### Boundaries

- **Always:** take Arabic from the corpus; keep the word deck's files and progress as they are; show new screens as mockups first.
- **Ask first:** audio for single words, new dependencies, changes to the finder's review, the merge to main.
- **Never:** change a shipped set, count verbs into the word share, add streaks or points, or make up an Arabic form for a table or a choice.

### Success criteria

1. 10 verb set pages build with 20 cards each and no card twice, and a test recounts 44.5% and the tables above from the corpus.
2. `sets.json` and all 50 `set-<n>.json` files are the same as on main (`git diff` is empty).
3. Every Arabic form shown occurs in the corpus (tested), and every card has a meaning, a split, a family and an example ayah with a meaning under each word.
4. Four different choices on all 200 cards, and never two that fit the same spelling (tested).
5. Word progress is the same before and after a verb review, and verb progress survives a save by the Release 2 code (both tested).
6. The coloured letters still join up in Chromium, Firefox and WebKit.
7. All steps work by keyboard and touch at 390 px with 44 px targets, and the axe checks pass.
8. No new failures in the existing tests.
