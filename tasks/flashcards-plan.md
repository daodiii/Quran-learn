# Implementation Plan: Quran word flashcards

Spec: `docs/superpowers/specs/2026-12-13-flashcards-design.md` (approved 2026-12-13, corrected and
answered the same day). Design: mockup **B Quran meter**, `docs/redesign/mockups/flashcards/b-meter.html`.
Tasks are tracked in `tasks/flashcards-todo.md`. (`tasks/plan.md` and `tasks/todo.md` belong to the
Forty Hadith work and are left as they are.)

## Overview

A `/flashcards/` area. The home page leads with one bar for all 77,429 words of the Quran, cut into
sets by the share each covers. Learners review 20-word sets, most common first, on a 7-box ladder. The
box also picks the card type: 4 choices, then flip, then audio (flip until word audio exists). Progress
is saved on the device only. v1 ships Sets 1–10: 200 words, 66.7% of the Quran's words.

## Architecture decisions

- **Two generated, committed data files, made on purpose and not on every build.**
  `src/data/flashcards/sets.json` (frozen set membership) and `public/data/flashcards/set-<n>.json` (card data).
  This follows `home:data` and `vocab:build`. Tests guard both, so `npm run build` stays as it is and the
  sets cannot drift.
- **Everything is counted from the corpus file only**
  (`src/data/morphology/quranic-corpus-morphology-0.4.txt`): counts, roots, the ayah text and the word's
  place in the ayah. The home-reader data numbers words differently, so it is not used (memory: corpus
  counting traps).
- **The card key is `lemma|POS`,** the same key the finder saves (`${a[3]}|${a[4]}` in `src/scripts/finder.ts`).
  That makes moving "My words" across a lookup rather than a guess. Pronouns, which have no lemma, use
  `PRON:3MS`-style keys and never clash with finder keys.
- **Pure logic in `src/lib/`, one file per concern** (schedule, choices, store), in the style of
  `finder-saved.ts`: functions that take `now`, plain data, node:test. The page scripts only wire up the DOM.
- **One review script serves both entry points:** `/flashcards/review/` (today's session) and
  `/flashcards/set-<n>/` (that set only). Set pages are static, so a teacher's link works with no storage.
- **The finder's review is not touched.** Its "My words" panel gets one link to flashcards. The finder keeps
  writing to `qg-finder-words`, and flashcards reads that key and copies the words across. It never deletes them.
- **Word audio is out of v1.** Boxes 6–7 render as flip cards with the ayah audio, behind one
  `cardType(box, hasWordAudio)` function.

## Dependency graph

```
corpus file
  └─ T1 sets.json (frozen) ───────────────┐
       └─ T2 set-<n>.json card data       │
            ├─ T3 gloss check sheet       │ (owner sign-off gates release)
            ├─ T5 choices (distractors)   │
            └─ T7 home page ─── T8 review screen ─── T9 set pages
  T4 schedule ──────────────────┘            │
  T6 store + finder migration ───────────────┴─ T10 My words deck
                                                   └─ T11 nav, home line, privacy
                                                        └─ T12 release gate
```

T4 and T6 need nothing but the spec. T3 runs alongside Phase 2 and 3.

## Task list

### Phase 1: Data (highest risk first)
- [x] T1: Frozen sets 1–10 from the corpus
- [x] T2: Card data for each set (gloss, root, count, lessons, shortest ayah)
- [x] T3b: Transliteration and face fixes
- [x] T3: Gloss check sheet for the 200 words (owner signed off 2026-12-13)

### Checkpoint A: data
- [ ] `npm run test:site` passes with the new tests. Sets 1–10 = 66.7%, Set 1 = 32.7%.
- [ ] Every one of the 200 cards has a gloss and an ayah. The owner has seen the sheet.

### Phase 2: Logic (no UI)
- [x] T4: Schedule: boxes, gaps, card type, today's session, "I'm on Set N", known share
- [x] T5: Wrong choices: same part of speech, fallbacks, no shared meaning word, no same face
- [x] T6: Store: `qg-flashcards` v1, save-failure path, "My words" migration from the finder

### Checkpoint B: logic
- [ ] All new unit tests pass; `npm run test:lookup` still passes (finder untouched).

### Phase 3: Pages (each slice is usable on its own)
- [x] T7: `/flashcards/` home in design B: Quran bar, Today block, sets, first visit, "I'm on Set N"
- [x] T8: Review screen: one turning card, all card types, keyboard, Done for today
- [x] T9: `/flashcards/set-<n>/` pages for Sets 1–10, with a word list and "Start this set"
- [x] T10: "My words" deck on the home page, plus the link from the finder

### Checkpoint C: feature works end to end
- [ ] `npm run build` clean. In the production preview: first visit → Set 1 → all three card types →
      reload keeps progress → Done for today. Phone (390 px) and desktop (1440 px), no sideways scroll.
- [ ] Owner looks at the real pages before they are linked from the site.

### Phase 4: Connect and release
- [x] T11: "Flashcards" in the nav and footer, "N words due" line on home, privacy page key
- [ ] T12: Release gate: full tests, Playwright baseline comparison, a11y, gloss sign-off, PR

### Checkpoint D: complete
- [ ] Spec success criteria 1–7 met. Nothing else outstanding, or the held list is shown to the owner.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| A set changes after shipping (tie order, corpus quirk) | High: "Set 5" stops meaning the same thing | T1 freeze test compares member keys and order with a committed copy. The generator refuses to overwrite existing sets. |
| Finder lemma form ≠ corpus LEM form, so My words fails to map | Med: saved words not carried over | T6 tests with real keys taken from `word-lookup.json`. Words that don't map stay in the finder, and the count is shown. |
| A gloss is missing or wrong for some of the 200 | High: we teach a wrong meaning | T2 fails if any card has no gloss. T3 sheet checked against the corpus, with owner sign-off as a release gate. |
| Long shortest-ayah for rare small words, too long on a phone | Low | T2 records the ayah length. Cards over ~12 words show a trimmed window around the word, with "…" and the full reference. The ayah audio still plays the whole ayah. (New: owner to confirm.) |
| Too few words of one part of speech in early sets | Med: wrong choices give the answer away | T5 fallback order from the spec, with tests on Set 1, which has only 3 verbs. |
| Playwright tests a stale build on a port another worktree holds | Med: false passes | Check the port is free before running. Run against `npm run preview` on a free port (memory: Playwright port trap). |
| ~85 Playwright specs already fail on main | Low | Compare against the baseline list. Only new failures count. |
| Header resizes at 10 px scroll and breaks clicks | Low | Scroll fully into view in specs (memory: header bounce). |

## Parallel work

- After T1: T2, T4 and T6 are independent (T4 and T6 don't even need T1).
- T3 (gloss checking) runs alongside all of Phase 2 and 3.
- T7–T10 are sequential: they share the page script and styles.

## Out of v1 (held, not planned)

- **Verb deck (approved by the owner 2026-12-13, next release):** verbs in every tense, mockup `verbs.html`.
  Planned after v1 ships; it reuses T4, T6 and T8.

- Word-by-word audio source (licence, privacy line), after launch.
- Sets 11+ (up to 1,000 words, 88.2%), each batch after its glosses are checked.
- FSRS in place of the box ladder.
- Retiring the finder's review (owner decides after launch).

---

# Release 2: Sets 11–50 (plan approved by the owner 2026-12-26)

Spec: "Release 2" in `docs/superpowers/specs/2026-12-13-flashcards-design.md`. Joins:
`docs/superpowers/specs/2026-12-26-flashcards-joins.md`. Tasks R1–R9 in `tasks/flashcards-todo.md`.
Branch `feat/flashcards-sets-11-50`.

## Decisions

- **Joins live in `MERGES`** (`src/lib/flashcards-keys.ts`), an explicit list. The builder and the browser already share it,
  so saved finder words map the same way. A test fails if a split spelling in the 1,000 is neither joined nor on the
  "kept separate" list.
- **`extendSets` still refuses any change to shipped words or order,** but takes fresh counts and shares, and ranks the new
  words without the shipped ones.
- **Data freezes last.** The 1,000 words freeze only after the meaning check, because reading the words may turn up one
  more join.
- **One release.** Everything ships in one pull request after the owner's sign-off.

## Order

```
R1 joins + ranking ── R2 clean faces ── R3 meaning check ── [owner signs off] ── R4 freeze
      └─ R5 saved progress moves                                                    │
R6 review loads less ───────────────────────────────────────────────────────────────┤
R7 layout mockup ── [owner picks] ── R8 build the pages ────────────────────────────┴─ R9 release
```

## Risks

| Risk | Impact | What we do |
|---|---|---|
| A join is missed and found after release | High: new sets cannot be re-ranked | The completeness test in R1, the read-through in R3, and freezing last |
| A wrong meaning ships | High | Every card is read against its ayahs. The owner sees changed and doubtful ones first |
| Saved progress is lost when keys join | High | R5 tests every old key type, and the stronger box always wins |
| 50 sets make the page heavy or hard to scan | Medium | R6 loads less, and R7 is agreed as a mockup first |
