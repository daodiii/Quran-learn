# Handoff: flashcards flow and the cookie strip (2026-12-29)

## Where the work is

- Worktree: `C:\Users\daodi\code\Quran-learn\.claude\worktrees\flashcards-verb-deck-7badfc`
- Branch: `feat/flashcards-flow`, from origin/main `29e50b4`. **Nothing is pushed. There is no PR.**
- Work in that worktree (the branch is checked out there). Do not work in the main checkout.

## Done

- Changes 1 to 5 of the review, with the owner's picks **Home 2** and **Meet 1** (tasks F1 to F7 in
  `tasks/flashcards-todo.md`). The F8 checks are written under F8 there, with the held list.
- **Cookie notice (owner said "Yes, short strip"):** at 600 px wide and below it is a strip along the bottom, with the
  shorter sentence and 44 px buttons (`src/components/CookieBanner.astro`). Short screens have tighter spacing above
  Start (`src/styles/flashcards.css`). `tests/flashcards-fit.spec.ts` now requires 0 px of Start under the notice.

## Checks on the last build (with the strip)

- Flashcards browser tests: 113 passed, 1 timed out (`Verb home › on a phone: nothing sideways ... axe`, 30 s limit).
  It passed when run alone. That run of all three files took 3.5 minutes; earlier ones took 1 to 2.
- Start is clear of the strip (0 of 48 px) on the words and verbs home at 390×844, 390×660, 360×640, 375×548 and
  1440×900. A trial before the build showed 4 px covered at 320×568 on the verb home; that size was not re-measured.
- Unit tests (202 pass) and the full Playwright run (355 pass, 90 fail, the same 90 as main by name) were run
  **before** the strip. The full run was at `21b53d1`.

## Left to do

1. **Look at the strip on other pages, on a phone.** The notice is on every page: home, learn, a lesson, a surah page,
   about, privacy, resources and the word finder. Both tones (`night` and `light`) use the new rules.
2. **Lesson pages need a particular look.** `src/styles/lesson-steps.css:73` lifts `#cookie-banner` to `bottom: 5.6rem`
   above the lesson's bottom bar. The strip was designed to sit on the bottom edge (rounded top corners, top border
   only), so it may look wrong when lifted.
3. Run the full Playwright suite again and compare failing test names with main (see below).
4. Remake the picture page and show the owner: start a preview, then
   `node docs/redesign/mockups/flashcards/built-walk.cjs http://localhost:4391` (writes `built-flow.html`, not in git).
5. Add the strip and the measured numbers to `docs/redesign/mockups/flashcards/notes.md` (it still says the notice
   covers Start on short screens), and update the F8 note in `tasks/flashcards-todo.md`.
6. The owner approves the merge. Then push, open the PR, and tick F8 and V14.

**Open question to the owner, asked once and not answered:** should the bar fill by share of the Quran instead of by
words known in a stage? Do not build it without a yes.

## How to run things

- Build: `npm run build` (about 4 to 5 minutes; it empties `dist`, so stop any preview first).
- Preview: `npx astro preview --port 4391` in the background. Check the port is free first. Stopping the background
  task can leave the `node` process listening: find it on the port and stop that process id.
- Tests: `PLAYWRIGHT_PORT=4391 npx playwright test tests/flashcards.spec.ts tests/flashcards-verbs.spec.ts
  tests/flashcards-fit.spec.ts --reporter=line`
- The full run leaves untracked `*-win32.png` snapshot files in `tests/`; delete the ones it made.
- Main comparison: temporary worktree of `29e50b4` in a short path, link `node_modules`, build, run the five failing
  files (accessibility, cards, components, font-verification, navigation) on another port, compare by test name.

## Traps

- The double-tap guard in `flashcards-review-shell.ts` ignores a second click on the same spot within 350 ms. Tests
  and scripts wait 400 ms between such taps; do not weaken the guard.
- Python edits: files are CRLF or LF. Normalise, assert each replacement matches once, write a temp file and rename.
