# Flashcard mockups: notes

Three working mockups of the flashcards home page and the review screen, for the spec in
`docs/superpowers/specs/2026-12-13-flashcards-design.md`. They use the stepped lessons' tokens and fonts (`fc.css`).

**Picked 2026-12-13: B Quran meter.** The build follows `b-meter.html`; A and C stay here for reference.

## Open them

Open `compare.html` to see all three side by side (desktop and phone), with buttons for each screen. Any page also opens on its own,
straight from disk. Add `?view=` with `home`, `start` (first visit), `choice`, `right` (answered), `flip`, `back` or `done`.
`node docs/redesign/mockups/flashcards/shots.mjs` rebuilds `shots/` headless (54 screens, 1440 and 390 px; none scrolls sideways, no script errors). Views also include `wrong` and `thin` (a little word with no root, lessons or ayah: 15 of Set 1's 20 words have no root).

## Data

- Set 1 is the real 20 most common lemmas, counted from the Quranic Arabic Corpus 0.4 (`build-data.py`). Meanings follow the 200-words page.
- The share per set (32.3, 9.8, 6.4, 4.2, 3.4, 2.7, 2.2, 2.0, 1.8, 1.6%; 66.3% together) was measured the same way. Pronouns have no lemma in the corpus (3,307 words), so they are grouped by person and number; *huwa* and *hum* are in Set 1.
- `fc-data.js` was corrected by hand after `build-data.py`: the script's automatic ayah pick took the wrong word for some entries (for example أَرْسَلَ for عَلَى), because the home-reader files split words differently from the corpus.
- The example ayahs come from the word-by-word surahs the site already ships (`public/data/home-reader`). The real build needs a
  proper source for every ayah, since 9 of the 20 Set 1 words have no example in this mockup (some occur in those surahs, but their word numbering differs from the corpus).
- The learner is a sample: Set 1 done, 12 of Set 2 known, Set 3 started. "32 words, about 38%" is that sample, not a measurement.

## What all three share

- The same cards: Arabic large in the Hafs font; pick from 4, or flip and judge yourself ("Not yet" / "I knew it", keys J and K, 1 to 4 for choices, Space to flip).
- The same back of card: meaning, transliteration, part of speech, the ayah with the word marked (tint plus underline, not colour alone), Listen, root (to the finder), count in the Quran, lessons it is in.
- Wrong choices are words of the same kind (verbs for a verb) from sets the learner has already met.
- Quiet progress only: words due, a bar per set, "you know N words, about X% of the Quran's words". No streaks or points.
- "On a new device? Start at Set N" on the home page.

## The three

- **A Desk** (recommended). A list of sets by stage with a side rail for your words, My words and new device. Review looks like a lesson step: the word on the left, the meaning on the right, buttons in the bottom bar. Closest to the lessons and the quiz, so it feels part of the same site. Plain, but it explains itself quickest.
- **B Quran meter.** The home page leads with a bar of all 77,429 words, each set as wide as its share. It shows why the order matters: Set 1 is a third of the bar. Review is one card that turns over (a 0.3 s turn, none under reduced motion). The bar is the strongest idea of the three and could also go into A.
- **C Ayah first.** Sets are numbered tiles (Set 5 = day 5, your idea of knowing where you are). Each card shows the word inside an ayah. Best for meaning in context, and closest to the site's goal of reading the Quran. Harder for words with no short ayah, and the tiles take a lot of room on a phone.

## Not in the mockups

- The audio-only card type (waits for a word-audio source, open question 2 in the spec).
- The My words list, the set pages (`/flashcards/set-5/`), empty and error states (storage blocked).
- Transliteration with long vowels (ā) falls back to a system font here because the mockup's Geist subset lacks them; the site already handles this.

## Release 2: 50 sets (2026-12-26)

Two versions of the home page for 50 sets in 6 stages. Both cut the Quran bar by stage instead of by set. Open
`d50-stages.html` or `e50-tiles.html` (straight from disk; the top bar switches version and learner).
`node docs/redesign/mockups/flashcards/shots50.mjs <outdir>` takes the screenshots. The learner is a sample.

- **D: a list that opens.** The table of today, folded by stage; the learner's stage is open. Shows each set's share.
- **E: one stage at a time.** Today on top across the page, six stage buttons, and the sets of one stage as tiles. Shorter page.

**Picked: E** (the owner, 2026-12-26). Built in `src/pages/flashcards/index.astro`.

## Release 3: the verb deck (2026-12-27)

Open `verb-deck.html` from disk; the top bar goes to every step. The Arabic, counts and ayahs are real (`verb-deck-data.mjs` copies them from the
card files; the five ayahs were compared with the corpus). The learner is a sample. `verb-walk.mjs` checks every step and makes one page of pictures.

- **A: like the word page.** The bar of all 19,356 verb words, today, and ten set tiles.
- **B: who and when.** Today first, then a table of who (he, she, they, you, we, I) by when (past, present, command). Each box shows the most common
  form of its kind and fills in as forms are learned. The set tiles are below. A longer page, but it teaches the front letters and endings.

The cards, set page and end of review are the same in both.

Found while making them, to keep in the build:

- The Quran font melts some letter pairs into one shape: the front letter with ج ح خ, and ل with نا. The line then runs under both letters. An invisible
  joiner (U+200D) between the two parts fixes it. Use it only for those pairs: elsewhere it stretches the word in WebKit.
- Family rows can show a form that never stands alone (ءَاتَىٰكُمْ, he gave you). Its joined part is grey, with a line that says so.

Checked at 1440 and 390 px in Chromium and WebKit: no sideways scroll, targets at least 44 px, letters join. The Windows WebKit build draws no vowel
signs, so a real iPhone or Mac still needs a look. **Firefox is not checked:** Windows refuses to start the test copy on this computer.

**Picked: B** (the owner, 2026-12-27).
