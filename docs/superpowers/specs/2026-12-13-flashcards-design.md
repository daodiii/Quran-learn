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
