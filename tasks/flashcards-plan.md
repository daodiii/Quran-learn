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

---

# Release 3: Verb deck (draft 2026-12-27, waiting for the owner's approval)

Spec: "Release 3" in `docs/superpowers/specs/2026-12-13-flashcards-design.md`. Tasks V1–V14 in `tasks/flashcards-todo.md`.
Branch: `feat/flashcards-verbs`, made after approval from the commit that holds this plan (branch
`claude/flashcards-verb-deck-7badfc`), since the plan is not on main.

## Overview

A second deck of 200 verb cards in 10 sets, 44.5% of the Quran's verb words. A card is one verb, one "when" and one "who". The learner reads a
real form in its ayah and picks who does it and when. The back shows how the form is built and the verb's family.

## Decisions

- **A separate deck in every layer:** its own set file, card files, storage key, pages and review. The word deck's data and progress stay as they are. The two
  share the schedule, the page styles and the outer part of the review screen.
- **The corpus does the cutting.** It already marks object pronouns, front words and almost every subject ending as parts of their own, so the split is read from
  it. Two things are cut by rule: the front letter of the present, and the *-at* of "she" in the past (7 cards). That was clean on all 193 cards with nothing attached.
- **English is made from parts.** 92 verbs times a few parts, plus one rule table for who and when. Exceptions are written by hand and win over the rule.
- **The shared review shell is split out first, with no change in behaviour.** The word deck's Playwright tests prove it before any verb code uses it.
- **Freeze last,** after every meaning has been read, as in Release 2.
- **One release,** one pull request, merged on the owner's yes.

## Order

```
V1 mockups ── [owner picks] ────────────────────────────────┐
V2 count and rank ── V3 spelling, split, family             │
                       ├─ V4 English from parts ─┐          │
                       └─ V5 example ayahs ──────┼─ V7 read all 200 ── V8 freeze
                          V6 four choices ───────┘                        │
V9 saved progress ─────────────────────────────────────────┐              │
V10 split the review shell ── V11 verb review ─────────────┴──────────────┤
                                  └─ V12 verb home and set pages ── V13 switch, home line, privacy ── V14 release
```

V1, V2, V9 and V10 depend on nothing and can start at once. V6 needs V4. Pages are built on draft card files from V3–V5, so they do not wait for V8. V12 waits for
the owner's pick.

## Risks

| Risk | Impact | What we do |
|---|---|---|
| A saved field is lost through a tab left open from Release 2 | High | A separate storage key. V9 tests it with the Release 2 code's behaviour |
| The word deck breaks while the review is split up | High | V10 changes no behaviour and is its own commit, with the existing tests run before and after |
| A meaning is wrong for the ayah ("he was" after *lam*, "she" for rivers) | High | The example order in the spec, and V7 reads each card in its ayah |
| A form should not have been in the deck, found after release | High: sets cannot be re-ranked | V7 reads every card before V8 freezes. The left-out list is in the spec and in a test |
| Coloured letters break the joined script in Safari | Medium | V1 tries the real markup in WebKit first. If it fails, mark the parts with an underline drawn behind the whole word |
| The back is too long on a phone | Medium | V1 shows it at 390 px with the longest family, *kāna* |
| Learners take on too many cards a day | Medium | Own review, 5 new a day, nothing starts by itself |
| Tests hit another checkout's server | Medium | Set `PLAYWRIGHT_PORT` and check that the port is free first |

## Not in this release

- Verb Sets 11 and up (Sets 11–15 would bring 50.7%).
- Audio for single words. It needs a source and the owner's yes.
- Cards for nouns made from verbs (doer, done-to, verbal noun).
- Teaching the patterns I–X. The finder and the verb forms page cover them.
