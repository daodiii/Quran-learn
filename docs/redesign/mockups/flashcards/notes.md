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

## Release 4: a sitting from start to end (2026-12-28)

Changes 1 to 5 from `docs/research/flashcards-review-2026-12-28/report.md`, drawn as one flow. Open `flow.html` from disk; the top bar goes to
every screen. The Arabic, meanings, counts, verses and wrong answers are real (`flow-data.mjs` reads the card files and uses the site's own
functions for the choices). The learner and the numbers in the week ahead are a sample. `flow-walk.mjs` checks every screen and makes one page
of pictures, `flow-steps.html` (not in git; run the script to make it again).

Two choices for the owner. Every other screen is the same.

- **Home, coming back. Home 1: Today first.** The dark Today block, then the week ahead, then the Quran bar. **Home 2: the bar first**, as now.
  On a 390 px wide phone "Start review" ends at 500 px from the top in Home 1 and at 766 px in Home 2 (measured), so Home 2 needs a scroll
  on any phone whose browser shows less than that.
- **Meeting new words. Meet 1: one word per screen** with its verse, five in a row, then the five questions. **Meet 2: five on one page**, and
  each verse comes after its question. Meet 1 is five more taps per group; Meet 2 is one.

What changes on every screen:

- **First visit.** The Start block is first and shorter, and "Start at" sits behind "Used flashcards on another device?". On a phone the cookie
  notice becomes a short strip on the bottom edge. Its sentence is cut to "Analytics cookies only if you accept. No ads, ever. Privacy policy":
  the owner should confirm that wording.
- **Study view.** No site banner or menu, only a way back, the count and the card. The count says "10 words to go" and goes down when a word is
  right, because a missed word comes back. One bar holds Next card, Turn over, Not yet and I knew it. On a phone it is fixed to the bottom of the
  screen. On a computer it sits at the bottom of a card area of one height (788 px down on a 900 px screen for every card that fits; a longer
  card, like a verb back, pushes it lower).
- **After a pick** the card's back takes the place of the four answers. The line at the top still says what was picked. This is the one thing
  that is no longer on screen: the four answers with the right one marked.
- **A missed word** comes back a few cards later with its answers in a new order. Right then: box 2, due tomorrow. A missed turn-over card comes
  back as pick-from-four, since it is in box 1.
- **End of a sitting.** How many moved up, the words that needed a second try, the week ahead, known and learning, one lesson link. From a set
  page the second button stays "Back to Set N".
- **Verbs.** A new form shows "How it is built" first. "Other forms of this verb" opens with a tap. The set page has a key for the two lines.

Still there on every card, by scrolling: the note, the verse word by word, Listen, root, count, lessons, the keyboard keys. Not drawn, and not
changed: My words, the notices when nothing can be saved or loaded, the footer, the "Who and when" table and the ten sets on the verbs page.

Found while drawing:

- The live bar says it is all 77,429 words of the Quran, but each stage fills by how many of its words are known (12 of 100 = 12%), not by how
  much of the Quran they are (25.6% of 57%). The mockup fills by share. This is a change to decide, not a bug fix to slip in.
- `verb-deck.js` adds a joiner (U+200D) that WebKit draws wrongly. This mockup takes the coloured word from `src/lib/flashcards-verb-text.ts`.

Checked in headless Chromium at 1440×900, 390×844, 390×660, 360×640 and 375×548 (about what Safari shows on the smallest iPhone): 140 screens,
no sideways scroll, targets at least 44 px, letters join, the cookie notice clear of Start, and all four answers on the first screen of every
question. That last check also runs on the word, the look-alike word and the verb form with the longest answers of all the sets (views
`fit-word`, `fit-twin`, `fit-verb`); the tightest is the verb at 375×548, which ends 6 px above the bottom. **Not checked:** WebKit, a real
iPhone, Safari, Firefox.

**Picked by the owner, 2026-12-29: Home 2 (the bar first) and Meet 1 (one word per screen).** `flow-picks.html` (not in git) puts the two
choices side by side. The first visit is the same in both: the Start block comes first. Built on branch `feat/flashcards-flow`, tasks F1 to F8
in `tasks/flashcards-todo.md`. Still for the owner: whether the bar fills by share of the Quran.

**The cookie notice on phones (owner: "Yes, short strip").** At 600 px wide and below it is a strip along the bottom edge with the shorter
sentence and 44 px buttons (`src/components/CookieBanner.astro`). On lesson pages it sits on the bottom bar (`lesson-steps.css`).

**Measured on the built site, 2026-12-29** (`tests/flashcards-fit.spec.ts`, production build, headless Chrome, first visit; the word home and
the verb home give the same numbers). Start is 48 px high:

| Screen | Start | Cookie notice | Start covered |
|---|---|---|---|
| 1440×900 | y 428 to 476 | y 736 to 874, bottom left | 0 of 48 px |
| 390×844 | y 469 to 517 | y 776 to 844 (68 px) | 0 of 48 px |
| 390×660 | y 469 to 517 | y 592 to 660 | 0 of 48 px |
| 360×640 | y 469 to 517 | y 572 to 640 | 0 of 48 px |
| 375×548 | y 417 to 465 | y 480 to 548 | 0 of 48 px |

At 320×568, which is not in the test, the word home is clear and the verb home has 5 px of Start under the strip.

**Other pages, at 390×844, 390×660, 360×640, 375×548 and 320×568.** The strip is 61 to 85 px high and lies along the bottom edge. Like the
old box, it covers whatever is in that part of the screen until the visitor answers. The sitting pages (`/flashcards/review/`) have no
notice. On a lesson it sits on the bar: at 320×568 the strip and bar together take 158 of 568 px. Not checked: the home page's pop-up sheet
with the notice still open.

The same test file checks the study view at the five sizes with the three wrong answers swapped for the longest answers in all the sets:
all four answers are on the first screen, the bar is over none of them, nothing scrolls sideways, targets are 44 px. On a card whose front
also holds a verse (every verb form, and look-alike words) the word and the verse now take their size from the height of the screen.
Checked by hand as well at 360×720 (fits) and 320×568 (the look-alike word with the longest verse is 24 px over, the verb form with the
longest verse 11 px over, with the longest answers; that size is not in the test). **Not checked:** WebKit, a real iPhone, Safari, Firefox.
