# Task list: Quran word flashcards

Plan: `tasks/flashcards-plan.md`. Spec: `docs/superpowers/specs/2026-12-13-flashcards-design.md`.
Work in the `feat/flashcards-spec` worktree (or a fresh one per phase). Stage explicit paths only.
Unit tests: `npx tsx --test <files>`, then add each new test file to `test:site` in `package.json`.

## Phase 1: Data

- [x] **T1: Frozen sets 1–10 from the corpus** (done 2026-12-13: 7 tests; LAST lemma stem rule reproduces the spec numbers)
  - Description: Count every corpus word (surah:ayah:word) once, under its STEM segment's `LEM:` and POS tag.
    A STEM pronoun with no LEM is keyed by its person/gender/number tag (`PRON:3MS`, `PRON:1S`), the rule that
    produced the spec's numbers. Convert the Buckwalter LEM to Arabic with the same conversion
    `scripts/build-word-lookup.ts` uses, so the key equals the finder's `a[3]|a[4]`. Sort by count, break ties by first appearance
    (surah, ayah, word). Slice into sets of 20 and write Sets 1–10 to `sets.json`, with each lemma's count and
    each set's share.
  - Acceptance:
    - Set 1 = 32.7%, Sets 1–5 = 56.6%, Sets 1–10 = 66.7% (after the 5 merges) of 77,429 words. Set 1 includes هُوَ and هُمْ.
    - Running the generator twice gives byte-identical output. It refuses to change an existing set (append only).
    - A freeze test fails if any set's members or order change.
    - Every non-pronoun key in Sets 1–10 exists as `a[3]|a[4]` in `public/data/word-lookup.json` (else My words
      migration would map nothing).
  - Verify: `npx tsx --test scripts/lib/flashcard-sets.test.ts`
  - Files: `scripts/lib/flashcard-sets.ts`, `scripts/lib/flashcard-sets.test.ts`, `scripts/build-flashcard-sets.ts`,
    `src/data/flashcards/sets.json`, `package.json`
  - Depends on: none. Size: M

- [x] **T2: Card data for each set** (done 2026-12-13: 5 pairs merged, mā/lā flagged twin, innamā face)
  - Description: For each of the 200 lemmas, build: Arabic face (most common vocalised form), transliteration,
    gloss (from `word-lookup.json` / `verb-forms.json` / `lessons.json`, the curated sources only), root, count,
    lessons it appears in, and the shortest ayah that contains it. The ayah text and the word's place in it
    come from the corpus file (Tanzil Uthmani). Write `public/data/flashcards/set-<n>.json`.
    Script: `npm run flashcards:data`. Pronoun cards have no lemma: their face is the most common written form
    of that pronoun stem, and their gloss comes from `lessons.json` or the word-lookup entry for that form.
  - Acceptance:
    - First check: the rebuilt ayah text matches the text lessons already ship (2:2 and 112:1 were checked by
      hand on 2026-12-13 and match). If it ever does not, fetch the Tanzil text instead.
    - All 200 cards have a gloss, a face and an ayah with the word's index. The test fails on any gap and names it.
    - The ayah text equals the corpus text for that reference (letters and marks).
    - Long ayahs (over ~12 words) carry a trimmed window around the word plus the full reference.
  - Verify: `npx tsx --test scripts/lib/flashcard-cards.test.ts`
  - Files: `scripts/lib/flashcard-cards.ts`, `scripts/lib/flashcard-cards.test.ts`, `scripts/build-flashcard-cards.ts`,
    `public/data/flashcards/set-*.json`, `package.json`
  - Depends on: T1. Size: M

- [x] **T3: Gloss check sheet (owner signs off)** (2026-12-13: 41 fixes in overrides.json; sheet `docs/superpowers/specs/2026-12-13-flashcards-glosses.md`; owner approved)
  - Description: A sheet of the 200 words: Arabic face (as the card shows it), gloss, count, two corpus example references, and a status
    (ok / changed / question). Check each gloss against the corpus and fix it in the curated source. List the
    look-alike pairs (*mā*/*mā*, *lā*/*lā*) with their two glosses.
  - Acceptance: every row has a status. The questions are put to the owner. The owner signs off in writing
    (recorded in the sheet).
  - Verify: the T2 data rebuilt after fixes, and the T2 tests pass.
  - Files: `docs/superpowers/specs/2026-12-13-flashcards-glosses.md` (plus curated gloss fixes, if any)
  - Depends on: T2. Size: S (writing), long (checking). Runs alongside Phase 2–3.

- [x] **T3b: Transliteration and face fixes** (done 2026-12-13: shared transliterator fixed, 1,275 finder forms corrected; بُنَىّ meaning fixed at source; 13 card overrides now automatic)
  - Description: the surface transliterator the finder shares gets some words wrong (ٱتَّقَىٰ "at-taqā" for ittaqā,
    أَلْقَى "al-qā", شَىْءٌ "shāʾun", وَلِىٌّ "walilun", ٱلنَّبِىُّ "an-nabibu", هِىَ "hia", ٱبْنُ "abnu"). Some faces fall back to the
    corpus dictionary form (أَحْبَبْ, آبَاء, آخِر, إِبْرَاهِيم, لَيْل) or a genitive (دُونِ, زَوْجٍ). Fix the transliterator where the
    rule is clear (hamzat al-wasl verbs, ī/iyy), which also fixes the finder; put the rest in a reviewed
    `src/data/flashcards/overrides.json` ({k: {ar?, tr?, gloss?}}), each override a real Quran form.
  - Acceptance: the T3 sheet has a transliteration column; every listed word reads correctly; `npm run test:lookup` passes.
  - Files: `scripts/lib/bw-surface.ts` (+test), `src/data/flashcards/overrides.json`, `scripts/lib/flashcard-cards.ts`
  - Depends on: T2. Size: S

### Checkpoint A
- [x] `npm run test:site` passes. The coverage numbers match the spec table.
- [x] Gloss sheet shown to the owner (approved 2026-12-13).

## Phase 2: Logic

- [x] **T4: Schedule** (done 2026-12-13: 15 tests; "I'm on Set N" brings Sets 1…N−1 back one set a day from tomorrow)
  - Description: `src/lib/flashcards-schedule.ts`. 7 gaps (10 min, 1, 3, 7, 14, 30, 60 days). `answer()` moves a card
    up one box or back to box 1. `cardType(box, hasWordAudio)` gives choice for boxes 1–2, flip for 3–5, and audio
    for 6–7, or flip when there is no word audio. `session(now)` gives every due card, then up to 10 new words from
    the next unfinished set. `startAt(n)` puts Sets 1…n−1 in box 3. `known()` counts box ≥ 4 and returns the
    share = Σ counts / 77,429.
  - Acceptance: tests cover each box move, each card type, the new-word limit, `startAt(5)` on an empty state,
    and the known share for a fixed sample.
  - Verify: `npx tsx --test src/lib/flashcards-schedule.test.ts`
  - Files: `src/lib/flashcards-schedule.ts`, `src/lib/flashcards-schedule.test.ts`
  - Depends on: none. Size: S

- [x] **T5: Wrong choices** (done 2026-12-13: 8 tests; extra fallback by broad kind of word before "any word")
  - Description: `src/lib/flashcards-choices.ts`. Pick 3 wrong choices from the learner's current or earlier sets,
    same POS. Fallback: same POS from the next sets, then any word from the learner's sets. Never two choices that
    share a meaning word. Never a choice with the same Arabic face as the answer. Use a seeded shuffle, so tests
    are stable.
  - Acceptance: tests on real Set 1 data (3 verbs only). For every Set 1–10 card, 3 valid wrong choices exist.
    No shared gloss word. *mā* "what" never appears with *mā* "not".
  - Verify: `npx tsx --test src/lib/flashcards-choices.test.ts`
  - Files: `src/lib/flashcards-choices.ts`, `src/lib/flashcards-choices.test.ts`
  - Depends on: T2. Size: S

- [x] **T6: Store and My words migration** (done 2026-12-14: 9 tests; MERGES moved to `src/lib/flashcards-keys.ts`; finder box 0–4 → card box 1–5)
  - Description: `src/lib/flashcards-store.ts`. Key `qg-flashcards`, `{v:1, cards, startedAt, myWords}`. Parse with
    a version guard, as `finder-saved.ts` does. `write()` returns false when storage fails. `migrate(finderList, lemmaIndex)`
    copies finder words that map to a card key (keeping box and due) and reports the ones that don't. It never
    writes to `qg-finder-words`.
  - Acceptance: tests for bad JSON, a wrong version, an empty state, and migration with real finder keys from
    `word-lookup.json`, both mapped and unmapped. Running the migration twice adds nothing.
  - Verify: `npx tsx --test src/lib/flashcards-store.test.ts`, and `npm run test:lookup` still passes.
  - Files: `src/lib/flashcards-store.ts`, `src/lib/flashcards-store.test.ts`
  - Depends on: none (uses T1's key format). Size: S

### Checkpoint B
- [x] All new unit tests pass and are listed in `test:site`. `npm run test:lookup` passes.

## Phase 3: Pages (design B)

- [x] **T7: `/flashcards/` home** (done 2026-12-14: 5 Playwright tests; "Start at" passes ?start=N so a blocked-storage review can seed it)
  - Description: a static page in B's design. Quran bar (one segment per set, width = share), axis mark
    "Sets 1 to 10: 66.7%", legend, stages (Stage 1 = Sets 1–5…), sets list. A client script fills the Today block:
    first visit (Start Set 1, "I'm on Set N" picker) or "N words due" with Start review, and colours the bar
    from storage. Styles come from `docs/redesign/mockups/flashcards/fc.css` (b- and shared rules only), moved to the site's tokens.
  - Acceptance: works with storage blocked (shows Start plus the no-saving line). The 66.7% figure is on the page.
    No sideways scroll at 390 px.
  - Verify: `npm run build`; Playwright `tests/flashcards.spec.ts` (home first visit, "I'm on Set 5",
    storage blocked).
  - Files: `src/pages/flashcards/index.astro`, `src/styles/flashcards.css`, `src/scripts/flashcards-home.ts`,
    `tests/flashcards.spec.ts`
  - Depends on: T1, T4, T6. Size: M

- [x] **T8: Review screen** (done 2026-12-14: 9 Playwright tests; focus goes to the back after turning, so a second Space never answers)
  - Description: `/flashcards/review/`. One card that turns over (B). Choice cards: 4 buttons, then right/wrong
    and the back. Flip cards: Turn over, then "I knew it" / "Not yet". The back shows the gloss, translit, root link
    to the finder, the ayah with the word marked, the ayah audio, the count and lessons. Progress "3 of 12".
    Twin cards (the مَا and لَا cards, `twin: true`) show their ayah line on the front, or a choice card would
    have more than one right answer.
    Done for today. Keys: Space flips, 1–4 pick, J/K or the arrows judge. Saves after every answer.
  - Acceptance: all three card types work by mouse, touch and keyboard. A reload mid-session keeps the answers
    given. A twin card shows its ayah on the front. Focus is visible. Arabic has `lang="ar" dir="rtl"`. Reduced motion means no turning animation.
  - Verify: `npm run build`; Playwright (answer one of each type, reload, Done for today, keyboard only).
  - Files: `src/pages/flashcards/review.astro`, `src/scripts/flashcards-review.ts`, `src/styles/flashcards.css`,
    `tests/flashcards.spec.ts`
  - Depends on: T2, T4, T5, T6, T7. Size: M

- [x] **T9: Set pages** (done 2026-12-14: 10 pages built; 2 Playwright tests)
  - Description: `src/pages/flashcards/set-[n].astro` for Sets 1–10, built from `sets.json`. Shows the set's 20
    words (Arabic, gloss, count), its share, and "Start this set", which runs the T8 review limited to that set.
    The page has a description and a canonical URL.
  - Acceptance: `/flashcards/set-5/` opened in an empty browser shows the same 20 words as anywhere else and
    starts them. Exactly 10 set pages are built.
  - Verify: `npm run build` (check the page count); Playwright (open set 5 directly).
  - Files: `src/pages/flashcards/set-[n].astro`, `src/scripts/flashcards-review.ts`, `tests/flashcards.spec.ts`
  - Depends on: T8. Size: S

- [x] **T10: My words deck** (done 2026-12-14: 3 Playwright tests; words outside the 200 get their card from finder-layer.json, loaded only when one is due: 420 KB gzip, no ayah, a finder link instead. HELD for the owner.)
  - Description: on a visit to `/flashcards/`, run the T6 migration once. Show a "My words" row with its count
    and due number. If any words did not map, add a line pointing to the finder. In the finder's My words panel,
    add a "Review these in Flashcards" link. The finder's own review stays.
  - Acceptance: words saved in the finder before the visit all appear (mapped) or are named as still in the
    finder (unmapped). `qg-finder-words` is unchanged afterwards. The finder's review still works.
  - Verify: Playwright (seed `qg-finder-words`, visit, check both); the `tests/finder.spec.ts` "My words" specs pass.
  - Files: `src/scripts/flashcards-home.ts`, `src/pages/flashcards/index.astro`, `src/scripts/finder.ts`,
    `tests/flashcards.spec.ts`
  - Depends on: T6, T7. Size: S

### Checkpoint C
- [x] `npm run build` clean. Full flow in the production preview at 1440 and 390 px, headless.
- [ ] Owner reviews the real pages (screenshots) before they are linked from the site.

## Phase 4: Connect and release

- [x] **T11: Nav, home line, privacy** (done 2026-12-14: 3 Playwright tests; nav fits at 1440/1100/900/390)
  - Description: "Flashcards" in `SiteNav.astro` (between Surahs and Resources) and in `SiteFoot.astro`. On the home
    page, a client-only "N words due" line that shows only when something is due. The privacy page lists
    `qg-flashcards`, and so does the key-list comment in `src/lib/progress.ts`.
  - Acceptance: the nav marks the current page on `/flashcards/*`. The home line is absent on a first visit.
    The privacy page names the key.
  - Verify: `npm run build`; Playwright (nav link, home line seeded and empty).
  - Files: `src/components/SiteNav.astro`, `src/components/SiteFoot.astro`, `src/pages/index.astro`,
    `src/pages/privacy/index.astro`, `tests/flashcards.spec.ts`
  - Depends on: Checkpoint C. Size: M

- [x] **T12: Release gate** (shipped 2026-12-14 as PR 56; 2026-12-14: test:site 123/123, test:lookup 164/164, validate:lookup OK, build OK,
  flashcards+finder Playwright 40/40 incl. 4 axe WCAG 2.1 AA scans; full suite 265 passed / 90 failed, the 47 in
  accessibility/font-verification/navigation are the same test names on origin/main be1bc2a, cards 18 and components
  25 match the known list; code-reviewer pass: 2 required + 3 optional fixed with tests. 10 set pages, 20 words each,
  66.7% stated. Gloss sign-off: owner approved all 200 on 2026-12-14. Open: push and PR, waiting for the owner.)
  - Description: run `npm run test:site`, `npm run test:lookup`, `npm run build`, the new Playwright spec, and the
    full Playwright suite compared against the origin/main failure list. Run an a11y check on the three pages,
    then `/review` on the diff. Confirm the owner's gloss sign-off (T3). List everything held, then open the PR.
  - Acceptance: spec success criteria 1–7 met. No new Playwright failures. A held list (or "nothing else
    outstanding") is given to the owner before merge.
  - Verify: the PR's `gh pr view --json changedFiles,additions,deletions,commits` matches the local commits.
  - Depends on: T1–T11. Size: S

### Checkpoint D
- [x] Owner approves the merge.

---

# Release 2: Sets 11–50 (plan approved by the owner 2026-12-26)

## Phase 1: Words and progress

- [x] **R1: Join split words and rank the new ones**
  - Add the approved joins to `MERGES` and the "kept separate" list. Let `extendSets` refresh shipped counts and rank
    new words after the shipped ones.
  - Acceptance: Sets 1–10 keep the FROZEN hash. 200 words = 67.6%, 1,000 = 89.2%. A test names any split spelling in the
    1,000 that is on neither list.
  - Verify: `npx tsx --test scripts/lib/flashcard-sets.test.ts`
  - Files: `src/lib/flashcards-keys.ts`, `scripts/lib/flashcard-sets.ts`, its test, `scripts/build-flashcard-sets.ts`
  - Depends on: the owner's yes to the joins. Size: M

- [x] **R2: Clean card faces**
  - Fix, in the builder, faces that start with a doubled letter (مَّاتَ "mmāta"), carry a recitation mark (قَدَمٌۢ), or come from a
    dictionary key with a digit (عَاد2, عَصَا2, صَٰلِح2).
  - Acceptance: a test finds none of these in the 1,000. Faces of the live 200 change only where one had the same fault.
  - Verify: `npx tsx --test scripts/lib/flashcard-cards.test.ts`
  - Files: `scripts/lib/flashcard-cards.ts`, its test. Depends on: R1. Size: S

- [x] **R5: Saved progress moves with its word**
  - On read, move joined keys to their card, and "My words" entries that are now in a set into the set cards. The stronger
    box wins.
  - Acceptance: tests for a joined key in `cards`, one in `myWords`, a word in both, and a "My words" word now in Set 11+.
    Running it twice changes nothing. `qg-finder-words` is untouched.
  - Verify: `npx tsx --test src/lib/flashcards-store.test.ts`; one Playwright test with old progress.
  - Files: `src/lib/flashcards-store.ts`, its test, `src/scripts/flashcards-home.ts`, `src/scripts/flashcards-review.ts`
  - Depends on: R1. Size: M

### Checkpoint 1
- [x] `npm run test:site` passes (139 of 139 on 32c54fb, 2026-12-27). The live 200 are unchanged except for counts and the approved joins.

## Phase 2: Meanings

- [x] **R3: Check the 800 new meanings** (four batches of 10 sets)
  - Read each card against its ayahs. Fix the meaning, face or transliteration in `overrides.json` with a reason. Shorten long
    meanings. Write a sheet per batch, changed and doubtful words first.
  - Acceptance: all 800 have a status. No meaning is over 45 characters unless the sheet says why.
  - Verify: the card tests; the sheet's row count is 800.
  - Files: `src/data/flashcards/overrides.json`, `docs/superpowers/specs/2026-12-26-flashcards-glosses-11-50.md`
  - Depends on: R1, R2. Size: L, split by batch

### Checkpoint 2
- [x] **The meanings are settled.** 2026-12-27: the owner chose Quran.com, Sahih International first, as the reference.

- [x] **R4: Freeze Sets 11–50**
  - Generate the sets and the card files, and add a second frozen hash.
  - Acceptance: 50 sets of 20, no word twice, and a second run gives the same bytes.
  - Verify: `npm run test:site`
  - Files: `src/data/flashcards/sets.json`, `public/data/flashcards/set-*.json`, the set tests
  - Depends on: Checkpoint 2. Size: S

## Phase 3: Pages

- [x] **R6: The review loads only the sets it needs**
  - Acceptance: a first review fetches at most 5 set files. Every choice card still has 4 different meanings, tested for
    all 1,000 words.
  - Verify: `npx tsx --test src/lib/flashcards-choices.test.ts`; a Playwright test counts the requests.
  - Files: `src/scripts/flashcards-review.ts`, `src/lib/flashcards-choices.ts`, its test, `tests/flashcards.spec.ts`
  - Depends on: none to build; final test after R4. Size: M

- [x] **R7: Mockup for 50 sets** (the owner picked E, 2026-12-26)
  - Two versions of the home page at 1440 and 390 px: the bar by stage, and a set list that opens the learner's stage.
  - Acceptance: **the owner picks one.**
  - Files: `docs/redesign/mockups/flashcards/`. Depends on: none. Size: S

- [x] **R10: A meaning under every word of the example ayah** (asked for by the owner, 2026-12-26)
  - On the back of a card only: on the front of a look-alike card it would give the answer away.
  - Data: `src/data/flashcards/ayah-words.json`, one meaning per word, written for that ayah. A new example ayah needs an
    entry there; a test fails without one.
  - 17 cards got another example ayah, because the old one used the word in another sense (nine of them in Sets 1–10). A cut ayah no
    longer starts right after a "not" (14 ayahs did).

- [x] **R8: Build the picked layout** (E)
  - Stages come from one shared list instead of being written into two pages. Update the text that says 200 words,
    10 sets or 88.3%.
  - The page builds rows for Sets 1–10 only, so the home script stops at Set 11 (7 Playwright tests fail until this is done).
    The "Sets 1 to 50" label under the bar also runs off a 390 px screen.
  - Acceptance: no text pinned to the old numbers. Every set can be reached by keyboard and has a 44 px target on a phone.
  - Verify: `npm run build`; Playwright, including the axe checks.
  - Files: `src/pages/flashcards/index.astro`, `src/pages/flashcards/set-[n].astro`, `src/scripts/flashcards-home.ts`,
    `src/styles/flashcards.css`, `tests/flashcards.spec.ts`
  - Depends on: R4, R7. Size: M

- [x] **R9: Release** (merged 2026-12-27 as PR 59, 32c54fb; checked live the same day: 1,000 words, 89.2%, Set 50 opens)
  - Full tests against the known failures on main, a review of the diff, a list of anything held, then the pull request.
  - Acceptance: spec "Release 2" criteria 1–6 are met. **The owner approves the merge.**
  - Depends on: all. Size: S

---

# Release 3: Verb deck (plan approved by the owner 2026-12-27)

Spec: "Release 3" in `docs/superpowers/specs/2026-12-13-flashcards-design.md`. Do the tasks in order, one commit each. Stop only at the
two owner gates: the mockup pick after V1 and the merge in V14.

## Phase 1: Design and data

- [x] **V1: Mockups of every step** (2026-12-27; the owner picked B, who and when; Firefox not checked, blocked on this computer)
  - The Words | Verbs switch on `/flashcards/`, the verb home (first visit and returning), a set page, and the card: choice front, right answer, wrong
    answer, flip front, back, done. Include a plain card (*yaʿlamūna*), one with a missing letter (*qul*), one with an attached part (*wa-ātū*), a look-alike
    (*takūnu*) and *kāna*'s long family. Real corpus data. Two versions of the verb home.
  - Acceptance: every step is side by side at 1440 and 390 px with nothing scrolling sideways. The coloured forms join up in Chromium, Firefox and WebKit.
    **The owner picks.**
  - Verify: headless screenshots of all steps in the three browsers.
  - Files: `docs/redesign/mockups/flashcards/` (new files and `notes.md`). Depends on: none. Size: M

- [x] **V2: Count and rank the verb cards** (2026-12-27)
  - Group verb words by verb, when and who. Apply the left-out list. Rank, and cut into sets of 20. Take the verb's key from the verb part of the word, not
    its last part (four words such as *biʾsamā* end in *mā*).
  - Acceptance: a test recounts the spec's numbers: 19,356 verb words, 4,651 cards, 262 left out (after V7), 19.9 / 35.3 / 44.5% for 1 / 5 / 10 sets, 92 verbs. Every one of
    the 92 is in word Sets 1–50. The generator only adds at the end.
  - Verify: `npx tsx --test scripts/lib/verb-cards.test.ts`
  - Files: `scripts/lib/verb-cards.ts`, its test, `scripts/build-verb-sets.ts`, `package.json` (add the test to `test:site`). Depends on: none. Size: M

- [x] **V3: Spelling, split and family** (2026-12-27)
  - For each card: the spelling shown, its front letter, verb and ending, any attached part, whether a root letter is hidden, and up to 8 family rows plus this
    card's own row (8 cards rank below their verb's top 8).
  - Acceptance: the parts put back together give the spelling exactly. Every spelling occurs in the corpus. 193 cards have nothing attached, 7 name
    their attached part, and 81 of the 193 are flagged for a note.
  - Verify: `npx tsx --test scripts/lib/verb-cards.test.ts`
  - Files: `scripts/lib/verb-cards.ts`, its test, `scripts/build-verb-cards.ts`. Depends on: V2. Size: M

### Checkpoint 1: counts
- [x] `npm run test:site` passes. `git diff origin/main -- src/data/flashcards/sets.json public/data/flashcards/set-*.json` is empty.

## Phase 2: Meanings

- [x] **V4: English from parts** (2026-12-27)
  - Write the English parts of the 92 verbs and one rule table for who and when. Exceptions, such as "it flows" for rivers and the forms of "to be", are
    written by hand.
  - Acceptance: all 200 cards and all family rows have a phrase. Within a verb, no past and present read the same.
  - Verify: `npx tsx --test src/lib/flashcards-verb-text.test.ts`
  - Files: `src/lib/flashcards-verb-text.ts`, its test, `src/data/flashcards/verb-meanings.json`. Depends on: V3. Size: M

- [x] **V5: Example ayahs with a meaning under each word** (2026-12-27)
  - Pick by the order in the spec. Write the missing word meanings as new entries (93 ayahs, 849 words). Extending an entry must not change what a word card shows.
  - Acceptance: every example has a meaning for each word. The 4 cards with no better place have a note. The 50 word card files rebuild with no change.
  - Verify: the verb card tests; `npm run flashcards:data`, then `git diff --stat -- public/data/flashcards/set-*.json` is empty (`git status` still
    lists them on Windows, for line endings only).
  - Files: `scripts/lib/verb-cards.ts`, its test, `src/data/flashcards/ayah-words.json`. Depends on: V3. Size: M

- [x] **V6: The four choices** (2026-12-27)
  - One wrong choice with another "who", one with another "when", one free, all of the same verb.
  - Acceptance: tested for all 200 cards with 50 seeds each: four different texts, never two that fit the same spelling, and the same seed gives the same choices.
  - Verify: `npx tsx --test src/lib/flashcards-verb-text.test.ts`
  - Files: `src/lib/flashcards-verb-text.ts`, its test. Depends on: V4. Size: S

- [x] **V7: Read all 200 cards** (2026-12-27) (two batches of 5 sets)
  - Read each card against its ayah on Quran.com, Sahih International first: meaning, split, note and family. Write the notes for changed letters.
    Write a sheet with changed and doubtful cards first.
  - Decide on *malakat*: left out.
  - Acceptance: 200 rows with a status. All 81 flagged cards have a note of one line. Anything that should leave the deck is listed with its reason, and the
    spec's numbers are updated.
  - Verify: the sheet's row count is 200; the verb card tests pass.
  - Files: `src/data/flashcards/verb-meanings.json`, `docs/superpowers/specs/2026-12-27-flashcards-verb-meanings.md`. Depends on: V4, V5, V6. Size: L, split by batch

- [x] **V8: Freeze verb Sets 1–10** (2026-12-27)
  - Acceptance: 10 sets of 20, no card twice, a frozen hash, and a second run gives the same bytes. The frozen hashes of word Sets 1–50 still pass.
  - Verify: `npm run test:site`
  - Files: `src/data/flashcards/verb-sets.json`, `public/data/flashcards/verbs/set-*.json`, `scripts/lib/verb-cards.test.ts`. Depends on: V7. Size: S

### Checkpoint 2: data
- [x] Spec criteria 1–4 are met, except the set pages (V12). The sheet is in the repo.

## Phase 3: Progress and pages

- [x] **V9: Saved progress for verbs** (2026-12-27)
  - `qg-flashcards-verbs`, version 1, using the shared schedule, with 5 new cards a day.
  - Acceptance: tests for a broken value, blocked storage and "Start at Set N". A read and a save by the word store leaves verb progress untouched, and the other way round.
    Verb answers never change `known()` for words.
  - Verify: `npx tsx --test src/lib/flashcards-verb-store.test.ts src/lib/flashcards-store.test.ts`
  - Files: `src/lib/flashcards-verb-store.ts`, its test, `package.json`. Depends on: none. Size: S

- [x] **V10: Split the review shell from the word cards** (2026-12-27; the page HTML is byte for byte the same in 12 states)
  - Move the queue, keys, turning, judging, focus and progress bar into a shared file. The word review gives it a front, a back and choices. No change a learner can see.
  - Acceptance: `tests/flashcards.spec.ts` gives the same results before and after, with no edits to the tests.
  - Verify: `npx playwright test tests/flashcards.spec.ts --reporter=line` on both commits, on a free `PLAYWRIGHT_PORT`
  - Files: `src/scripts/flashcards-review.ts`, `src/scripts/flashcards-review-shell.ts`. Depends on: none. Size: M

- [x] **V11: Verb review** (2026-12-27)
  - `/flashcards/verbs/review/`: the front with its ayah line, four choices or a flip, the back from the picked mockup, and "Done for today".
  - Acceptance: a learner can finish a set by keyboard alone and by touch at 390 px, and a reload keeps progress. It loads only the set files of today's cards. The
    axe check passes.
  - Verify: `npx playwright test tests/flashcards-verbs.spec.ts --reporter=line`
  - Files: `src/scripts/flashcards-verb-review.ts`, `src/pages/flashcards/verbs/review.astro`, `src/styles/flashcards.css`, `tests/flashcards-verbs.spec.ts`.
    Depends on: V5, V6, V9, V10, the owner's pick. Size: M

- [x] **V12: Verb home and set pages** (2026-12-27)
  - `/flashcards/verbs/` and `/flashcards/verbs/set-1/` to `set-10/`, from the picked mockup.
  - Acceptance: the shares come from the data, not from typed text. Without JavaScript the sets and their forms can be read. Every link and button is at least 44 px on a phone.
  - Verify: `npm run build`; Playwright at 1440 and 390 px with axe.
  - Files: `src/pages/flashcards/verbs/index.astro`, `src/pages/flashcards/verbs/set-[n].astro`, `src/scripts/flashcards-verb-home.ts`,
    `src/styles/flashcards.css`, `tests/flashcards-verbs.spec.ts`. Depends on: V11. Size: M

- [x] **V13: Switch, home line and privacy page** (2026-12-27)
  - Words | Verbs on both pages. The home page line counts both decks and leads to `/flashcards/` when both have cards due. The privacy page and the key list in `progress.ts` name the new key.
  - Acceptance: with only words due, the home line reads as it does today. With no verb progress the word page changes only by the switch.
  - Verify: `npm run build`; Playwright with words due, verbs due, both and none.
  - Files: `src/pages/flashcards/index.astro`, `src/scripts/home.ts`, `src/pages/privacy/index.astro`, `src/lib/progress.ts`,
    `tests/flashcards-verbs.spec.ts`. Depends on: V12. Size: M

### Checkpoint 3: works end to end
- [x] In the production build: start verb Set 1, answer cards, reload, finish, come back the next day. Word progress is unchanged.

## Phase 4: Release

- [x] **V14: Release**
  - All unit tests, the full Playwright run compared with the known failures on main, the coloured letters in three browsers, a review of the diff, and a list of
    anything held. Then the pull request.
  - Acceptance: spec criteria 1–8 are met. **The owner approves the merge.** The live pages are checked after the deploy.
  - Verify: `gh pr view --json changedFiles,additions,deletions,commits` matches the branch.
  - Depends on: all. Size: S
  - Checked 2026-12-27, one line per spec criterion:
    1. 10 pages, 20 cards each, 44.5% and the When and Who tables recounted (`verb-cards.test.ts`).
    2. `sets.json` and the 50 word files have no diff against main.
    3. Spellings, meanings, splits, families and ayahs tested on all 200 cards; the card files match a fresh build.
    4. Four different choices, none that fits the same spelling (`verb-cards.test.ts`, `flashcards-verb-text.test.ts`).
    5. The word progress string is identical before and after; the verb deck has its own key.
    6. **Partly.** Letters join in Chrome and in WebKit on Windows. Firefox does not start on this machine, and a real iPhone is still to be looked at.
       An invisible joiner between letters broke words apart in WebKit, so a font setting does that job (`apart` in `flashcards-verb-text.ts`).
    7. Keyboard, touch at 390 px, 44 px and axe (`tests/flashcards-verbs.spec.ts`).
    8. Full Playwright run: 91 failures here, 90 on main. The extra one is an axe contrast check on a surah page, which passes alone on both.

# Release 4: A sitting from start to end (the owner picked Home 2 and Meet 1 on 2026-12-29)

Changes 1 to 5 of `docs/research/flashcards-review-2026-12-28/report.md`, as drawn in `docs/redesign/mockups/flashcards/flow.html` (notes.md,
"Release 4"). Do the tasks in order, one commit each, on branch `feat/flashcards-flow`. Stop only at the owner's two open choices and at the merge.

Not changed: the sets, the seven boxes and their waits, the saved progress (same keys, same fields), My words, the finder.

- [x] **F1: A missed word stays due, and what is ahead**
  - A word in box 1 is due at once, so a missed word is still in today's review after a reload. One rule (`isDue`) for the review, both home
    pages and the line on the site's home page. New counts made from the saved `box`, `due` and `seen` only: the week ahead, words being learned,
    words answered today.
  - Acceptance: unit tests for each. `GAPS` is unchanged. Every old schedule test passes with no edit.
  - Verify: `npx tsx --test src/lib/flashcards-schedule.test.ts src/lib/flashcards-store.test.ts src/lib/flashcards-verb-store.test.ts`
  - Files: `src/lib/flashcards-schedule.ts`, its test, `src/lib/flashcards-verb-store.ts`, `src/scripts/home.ts`. Size: S

- [x] **F2: The order of a sitting**
  - A pure module: words from before first, then new words five at a time (meet five, then five questions). A missed word comes back three
    questions later, until it is right once. It gives the count of words to go and the numbers for the end screen. The four answers come in a new
    order on each try, and the right one never stays in its place.
  - Acceptance: unit tests, with these cases: nothing due, only new words, a set of 20, a miss with fewer than three questions left, a miss on the
    last card, two misses of one word. "Moved up" and "second try" add up to the words gone over.
  - Verify: `npx tsx --test src/lib/flashcards-sitting.test.ts`
  - Files: `src/lib/flashcards-sitting.ts`, its test, `package.json` (`test:site`). Size: M

- [x] **F3: The study view** (words, My words and verbs share it)
  - The review pages have no site menu: a way back, "N words to go", the card, and one bar for Next word, Turn over, Not yet, I knew it and
    Next card (fixed to the bottom on a phone). A new word is shown first (Meet 1); a verb form shows "How it is built" first. After a pick the
    back takes the place of the four answers. A tap on a turn-over card turns it. On the back the Arabic stays beside the meaning. "Other forms
    of this verb" opens with a tap.
  - Acceptance: by keyboard alone and by touch at 390 px. These still hold: two tabs keep each other's answers, blocked storage still works,
    only the needed files load, a second Space does not answer, Enter on a link does not skip the card, a reload keeps the daily limit, a verb
    review leaves word progress alone. A missed word comes back in the same sitting and ends in box 2. The axe check passes.
  - Verify: `npx playwright test tests/flashcards.spec.ts tests/flashcards-verbs.spec.ts --reporter=line` on a free `PLAYWRIGHT_PORT`
  - Files: `src/scripts/flashcards-review-shell.ts`, `flashcards-review.ts`, `flashcards-verb-review.ts`, the two `review.astro` pages,
    `src/styles/flashcards.css`, the two spec files. Depends on: F1, F2. Size: L

- [x] **F4: The end of a sitting**
  - How many words, from before and new; how many moved up; the words that needed a second try; what comes next (seven days); known and being
    learned, and what "known" means; one lesson that uses today's words. From a set page the second button stays "Back to Set N".
  - Acceptance: the numbers in the first line add up. The messages for nothing due and for a file that did not load are still there.
  - Files: the shell and the two review scripts, `flashcards.css`, the spec files. Depends on: F3. Size: M

- [x] **F5: Home pages (Home 2)**
  - First visit: the Start block first and shorter, "Start at" behind "Used flashcards on another device?". Coming back: the bar first, as now,
    then today, then the week ahead. New states: left unfinished, and how many words the next review has. The bar shows words being learned
    with stripes and a label. The fill of the bar stays as it is (by words known in a stage) and sits in one function. The verb home gets the
    same Start block, states and week.
  - Acceptance: the order is the real order of the page, set before the first paint, tested with saved progress. Without JavaScript every set
    can still be reached. 44 px targets on a phone.
  - Files: `src/pages/flashcards/index.astro`, `verbs/index.astro`, `src/scripts/flashcards-home.ts`, `flashcards-verb-home.ts`,
    `flashcards-common.ts`, `flashcards.css`, the spec files. Depends on: F1. Size: M

- [x] **F6: Set pages**
  - A line that says new words come five at a time. On a verb set page, a key for the lines under the letters.
  - Files: `src/pages/flashcards/set-[n].astro`, `verbs/set-[n].astro`, `flashcards.css`. Size: S

- [x] **F7: Everything fits, on five screen sizes**
  - Playwright on the production build at 1440×900, 390×844, 390×660, 360×640 and 375×548: all four answers on the first screen for the word,
    the look-alike word and the verb form with the longest answers of all sets; the bar never over an answer; no sideways scroll; targets 44 px.
    Measure the real cookie notice against Start on a first visit at each size and write the numbers down.
  - Files: `tests/flashcards-fit.spec.ts`. Depends on: F3, F5. Size: M

- [x] **F8: Release**
  - All unit tests, the full Playwright run compared with the known failures on main, a review of the diff, a list of anything held.
  - **The owner decides:** whether the bar fills by share of the Quran. **The owner approves the merge.** Tick V14 with this release.
  - The cookie notice on phones is the short strip the owner said yes to; numbers in `docs/redesign/mockups/flashcards/notes.md`.
  - The owner approved the merge and the strip's short sentence on 2026-12-29.
  - Full Playwright run with the strip (at 79688de): 349 pass, 98 fail. 91 are every name on the list for main saved by the earlier session (the
    90 counted before, plus a surah contrast test that passes alone); the other 7 pass when run alone (the computer was in standby
    during the re-run). The three flashcards files gave 111 of 114 in one run; the other 3 (home line) pass alone and in the full run.
    Unit tests at the same commit: 414 pass (site 202, lookup 164, verbs 28, hadith 20); `npm run validate` 0 errors, 518 warnings.
  - Done 2026-12-29, before the merge: unit tests (202 pass); the three flashcards spec files on the production build (114 pass); the
    full Playwright run (355 pass, 90 fail, and the same 90 fail on main 29e50b4 by test name); a review of the diff by the code-reviewer
    agent, with its two important points fixed (a false "You stopped before the end" after a sitting that ended a set; a double click or
    double tap that could answer the next screen) and four small ones. `docs/redesign/mockups/flashcards/built-walk.cjs` makes
    `built-flow.html`, pictures of every step of the built pages. Left open: this box, V14, and the owner's two choices above.
  - Held, not built: a screen reader was not used (a new question is not announced, only the result); `?set=999` gives an empty review
    with dead links; "moved up" also counts a right answer on a word in the last box; words placed by "Start at" or the finder never show
    the "left for today" state; right after "Start at Set 5" the bar shows 80 words as being learned; 320 px wide phones are not in the
    fit test (two long cards are 11 and 24 px over there); WebKit, Firefox and a real iPhone are not checked.
  - Also held: "left for today" shows only after a missed word or when the new words of the set were started today, so a learner who
    answers some due words, misses none and leaves sees "N due today" (no test covers it); a second tap on the same button inside
    350 ms is ignored, also on "Next word"; a reload in the middle of a sitting brings a missed word back as an ordinary card (same
    order of answers, counted as "moved up"); the bar moves once after the page is drawn for a learner who has only finder words;
    the verb end-to-end test accepts either kind of card; the reload after the Back button, the scroll padding and the double-tap
    guard on a real touch screen are not tested.
