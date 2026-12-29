# Flashcards review: what to improve, and why

28 December 2026. Research only. Nothing on the site was changed.

## In short

The flashcards already do several things better than most Quran word apps: one card per word (not one per spelling), a verse with a meaning under every word, the "share of the Quran" bar, coloured verb letters, and no streaks. The weak points are in how one sitting runs and in the phone layout:

1. **A missed word is not repeated in the same sitting.** It is booked for 10 minutes later, and the sitting ends. This is the change with the firmest evidence behind it.
2. **A new word is tested before it is taught.** The first thing a learner sees is a 4-choice question about a word they have never met. Nearly every leading app shows the word first. The studies on this point are mixed, so this one rests on practice and on how a first sitting feels.
3. **On a phone, the fourth answer is cut off** on word cards, and on a first visit the cookie notice covers the Start button.
4. **The end screen and the home page say "Done for today"** while missed words are waiting, and they show nothing about what comes next.
5. **A learner who already knows words has to guess a set number** to skip ahead. There is no "I know this word" and no level check.

## How I looked

- **Code:** the scheduler, the review screen, the home page, the set pages and the verb deck, as they are on `origin/main` (commit 29e50b4).
- **Live site:** a headless browser walked the whole flow on www.quranic-grammar.com at 1440 px and 390 px wide: first visit, a set page, a new-word sitting, the end screen, a returning learner, flip cards and the verb deck. It saved 32 screenshots. I opened 21 of them. The other 11 are the computer or phone twin of a step I had looked at, or a step whose words I read from the page instead (the home page after a first sitting). Positions on the phone were measured in the page, not judged by eye.
- **Research:** three separate research passes with sources opened on 28 December: the learning science, what 13 general apps do at each stage, and what 14 Quran or Arabic word products do.
- **Design:** judged against PRODUCT.md and the usual usability checks (is the state clear, can a mistake be undone, is the button under the thumb, how much must be held in the head).

Each finding is tagged: **[measured]** on the live site, **[code]** read in the source, **[seen]** in a screenshot, **[source]** from a page that was opened.

Screenshots: [first visit on a phone](phone-first-visit.png), [first card](phone-first-card.png), [after an answer](phone-after-answer.png), [end screen](phone-end-screen.png).

## What is already right (keep it)

| What | Why it holds up |
|---|---|
| Arabic to English only | For a reading goal, learning in this direction gave the larger gain in knowing meanings (Webb 2009). A reverse card is not needed. **[source]** |
| Pick from four first, then turn over and judge yourself | Quizlet Learn uses the same climb. Recall builds stronger memory than recognition (Rowland 2014), so moving to the flip card early is right. **[source]** |
| Sets of 20 | Set size makes little difference once spacing is equal (Nakata & Webb 2016). **[source]** |
| 10 new words a day | No study I found gives a number. It is a sensible middle; see 8.2 for letting the learner choose. |
| One card per word, not per spelling | The big Anki deck of Quran words has 15,346 notes of surface forms; a reviewer calls it a waste of time because one word comes back with every prefix. **[source]** |
| Coloured front letters and endings on verb cards | None of the Quran word products I found describes doing this. **[source]** |
| The share-of-the-Quran bar | Watching progress helps people reach goals (Harkin et al. 2016, 138 studies). **[source]** |
| No streaks or points | A 117-vote thread on a Quran app asks to hide its streak: pressure, and reading to keep a number alive. **[source]** |
| The box ladder itself | See section 9. The newer FSRS model has no measured saving over a ladder like this one. **[source]** |
| Right and wrong shown with an icon, a word and a border, not colour alone | Matches PRODUCT.md. **[seen]** |

## Findings by stage

Effort is my estimate: **S** about a day or less, **M** a few days, **L** a week or more. "Mockups" means the change alters the flow or the layout, so every step should be shown, computer and phone, before building.

### 1. First visit

| # | Now | Better | Effort |
|---|---|---|---|
| 1.1 | On a 390 × 844 phone the cookie notice sits at 695 to 830 px and the Start button at 738 to 786 px, so the notice covers the button. **[measured]** | Move the notice on this page, or make the Today block shorter so Start sits above it. (The review page already drops the notice for the same reason.) | S |
| 1.2 | A learner who knows some Arabic must pick "Start at Set N" and guess N. **[code]** | A two-minute level check that marks sets as known (Busuu, Lingvist, Kalaam and Tafahum all do this), and an "I already know this word" button on every new word (Drops, Memrise). **[source]** | M to L, mockups |
| 1.3 | The page explains the bar well but does not say what a sitting is like. | One line under Start, for example "You meet 5 words, then you are asked about them." (True only after 2.1.) | S |

### 2. Meeting a new word

| # | Now | Better | Effort |
|---|---|---|---|
| 2.1 | "Start Set 1" opens straight on a 4-choice question. The only place the words are shown first is the set page, which the Start button skips. **[code] [measured]** | A "meet the word" step: the word, its meaning, the note, the verse and Listen, with no question. The question comes a few cards later. WaniKani teaches in batches of 5 and then quizzes; Drops shows picture and sound first; Duolingo gives a hint on tap. **[source]** The studies are mixed: making your own guess and then seeing the answer beat reading and beat choosing among options (Potts & Shanks 2014), but in another study guessing did not strengthen the link between word and meaning (Seabrooke et al. 2019). | M, mockups |
| 2.2 | 10 new words arrive as one run of 10 questions. **[code]** | Two groups of 5: meet 5, answer on those 5, then the next 5. | Part of 2.1 |

### 3. The question

| # | Now | Better | Effort |
|---|---|---|---|
| 3.1 | On a phone the banner, the header and the back link fill the first 204 px. The card is then 398 px tall for a word 96 px tall, and the fourth answer ends at 873 px on an 844 px screen. **[measured]** On a 1440 × 900 computer the fourth answer runs to the bottom edge. **[seen]** | A study view: no banner, a slim header, a shorter card, and all four answers inside the first screen with room for the browser's own bar. AnkiMobile keeps the answer buttons at the bottom of the screen; Duolingo shows a progress bar, the question and one button. **[source]** | M, mockups |
| 3.2 | A flip card turns by the "Turn over" button or the Space key. Tapping the card does nothing. **[code]** | Tap anywhere on the card to turn it. Brainscape found that testers ignored the big Reveal button and tapped the card. **[source]** | S |
| 3.3 | "Turn over" sits in the middle of the card (456 to 504 px). The two judging buttons then appear at the end of the back, anywhere from 624 to 704 px down depending on the card. **[measured]** | One fixed bar at the bottom of the screen: Turn over, then Not yet and I knew it, always in the same place. | Part of 3.1 |
| 3.4 | Wrong choices are other words of the same kind (a small word among small words). **[code]** | Keep that rule, and prefer words that are easy to mix up: similar letters, the same root, or the learner's own earlier wrong pick. Multiple choice helps most when the wrong answers compete (Little & Bjork 2015). **[source]** | M |
| 3.5 | A card that comes back the same day has the same four answers in the same order. **[code]** | Reshuffle on every showing, so the learner cannot answer by position. | S |
| 3.6 | "I knew it" is never checked. A word counts as known after two picks from four and one self-judged flip. **[code]** | Now and then, ask a "known" word as a pick-from-four with hard wrong answers. Learners who judge themselves more accurately keep more (Dunlosky & Rawson 2012). **[source]** | S to M |

### 4. After the answer (the back of the card)

The back is already rich: meaning, how to say it, a note, the verse word by word, Listen, how often, the root, the lessons. The risk is clutter, so extra things should sit behind one "More about this word" line.

| # | Now | Better | Effort |
|---|---|---|---|
| 4.1 | The root is a link to the finder. **[code]** | Show the family on the card: other words in the sets from the same root, with their counts. The verb cards already have a family table. Root meanings are a top request on a Quran app's feedback board (71 votes). **[source]** | M |
| 4.2 | Look-alike words are kept apart, but the learner is never told they exist. **[code]** | A "Do not mix up with" line for look-alikes (mā "what" and mā "not"). | S to M |
| 4.3 | No way to report a wrong meaning from a card. | A small "Report a mistake" link. PRODUCT.md says the owner wants corrections; Duolingo lets learners report a wrong translation. **[source]** | S |
| 4.4 | Listen plays the whole verse. No sound for the word alone. **[code]** | Single-word files exist at Quran.com and can be played from another site (I checked one file: it loads, as audio, open to other sites). But the Quran Foundation terms say no rehosting, files kept a week at most, and credit required, and it is unclear whether an unregistered site may use them. **Ask them first; do not build yet.** **[source]** | Blocked |
| 4.5 | After a pick on a phone the page scrolls 245 px and the top of the card ends up 41 px above the screen. **[measured]** | In the study view (3.1), keep the meaning in sight and Next fixed at the bottom, as the verb cards already do. | Part of 3.1 |

### 5. Mistakes

| # | Now | Better | Effort |
|---|---|---|---|
| 5.1 | A missed card is booked for 10 minutes later and is not shown again. The sitting ends. **[code] [measured]** | Put each missed card back a few cards later, until it is answered right once. In "successive relearning" a missed item is tested again in the same session until it is right; in one classroom study students recalled over 60% of concepts learned this way, against under 20% for concepts they studied on their own, 24 days after the exam (Rawson et al. 2013, as reported by Dunlosky and others; I read this in the source). Anki and Quizlet both bring a miss back within minutes. **[source]** | S to M |
| | | **Where the word ends up:** a miss still puts it in box 1. When it is then answered right in the same sitting it moves to box 2 and is due tomorrow, the same as a new word answered right first time. Anki does the same after a lapse (a short relearning step, then one day). Nothing new is saved, so existing progress is untouched. A learner who leaves mid-sitting keeps the 10-minute booking, as now. | |
| 5.2 | A miss sends a word to box 1, also from box 7. **[code]** | Leave this. Anki's default also resets a forgotten card, and I found no evidence that it wastes reviews. **[source]** | None |
| 5.3 | Nothing counts how often a word is missed. **[code]** | Count misses per word. After three or four, show the word differently: another verse, its family, its look-alike. Anki flags such "leeches" at 8 misses and advises changing the card. **[source]** Needs one new saved number per word; old progress still reads. | M |
| 5.4 | No way back from a mis-tap. | "Undo" for the last answer. Anki has it. (WaniKani refuses it on purpose, so learners cannot fool themselves; one step back is a fair middle.) **[source]** | S |

### 6. The end of a sitting

| # | Now | Better | Effort |
|---|---|---|---|
| 6.1 | "Done for today. You went over 10 words. 3 moved up, 7 come back in 10 minutes." and one button. **[measured]** More than half of the phone screen is empty. **[seen]** (The 3 and 7 come from scripted answers, not from a learner.) | List the words that needed a second try, with their meanings. Say when the next review is and what tomorrow holds ("12 words tomorrow"). WaniKani tells learners to look at recent mistakes after every session. **[source]** | S to M, mockups |
| 6.2 | The share-of-the-Quran line appears only once a word is "known", which takes at least four days. **[code]** | Show words being learned too: "10 words started. A word counts as known after three right answers over four days." | S |
| 6.3 | No link onward. | One next step: the lesson that teaches a word from this sitting, or the next set. | S |

### 7. Home page and progress

| # | Now | Better | Effort |
|---|---|---|---|
| 7.1 | With words due in 10 minutes the home page says "Done for today. Nothing is due. Your next review is later today, at 21:55." **[measured]** | After 5.1 this happens only when a sitting was left unfinished. Then say "7 words come back at 21:55" with a button to go over them now. | S |
| 7.2 | The bar shows only "known". For the first four days it does not move. **[code]** | A lighter tint for words being learned (WaniKani shows every stage; Clozemaster shows 25, 50, 75, 100%). **[source]** | S to M |
| 7.3 | No look ahead. | A quiet 7-day forecast: how many words are due each day. This is WaniKani's return hook, and it fits "no streaks". **[source]** | M |
| 7.4 | The bar counts word occurrences. A reader may take 57% to mean "I understand more than half of the Quran". | One plain line: "This counts words you can recognise, not verses you understand." One Quran app states this openly. **[source]** | S |
| 7.5 | A set page is a fixed list. It does not show which words you know. **[code]** | Mark each word: new, learning, known. | S to M |
| 7.6 | For a returning learner on a phone, "14 words due today" comes after the title, the intro, the bar and a four-item legend, so the Start review button is near the bottom of the first screen. **[seen]** | Once a learner has started, put the Today block first and the bar second. Cut the legend to the colours that are on the bar at that moment. | S to M, mockups |
| 7.7 | Every set tile says "Set 3, Not started". **[seen]** | Show the first two or three Arabic words of the set on its tile. The Arabic is the hero. | S |

### 8. Coming back

| # | Now | Better | Effort |
|---|---|---|---|
| 8.1 | Progress lives only in this browser. A cleared browser or a new phone loses it; "Start at Set N" brings back the set but not each word. **[code]** | "Save my progress to a file" and "Load a file". Anki and Mochi do this with no account. **[source]** | M |
| 8.2 | New words per day is fixed at 10 (5 for verb forms) and review has no upper limit. **[code]** | A choice of 5, 10, 15 or 20 new words. When many reviews are waiting, hold new words back until the pile is cleared, as Anki advises. **[source]** | S to M |
| 8.3 | No reminder of any kind. | A calendar file ("Add a daily reminder to your calendar") and one question, "When will you study?". Plans of the form "after Fajr I do my words" have good evidence (Gollwitzer & Sheeran 2006). No app I found does this without an account, so it would be the site's own idea. **[source]** | S to M |

### 9. Scheduling

Keep the seven boxes. FSRS, the model Anki now uses, is free to use (MIT licence, checked) and about 22 kB, but its proven gain is in predicting forgetting, measured against Anki's old model. I found no measured saving in reviews against a box ladder. It also works best when tuned on a learner's own history, and a pick from four is not the kind of answer it is built for. The spec already keeps the schedule behind one function, so it can be swapped later if that changes.

### 10. The verb deck

What works: the verse is on the front of the card; all four answers fit on a phone (the last ends at 752 px of 844); the wrong answers are other forms of the same verb, which is exactly the "competing" kind the research favours; the Start button is in view on a first phone visit (519 to 567 px); and the "Who and when" table is a progress view no other product has. **[measured] [seen]**

| # | Now | Better | Effort |
|---|---|---|---|
| 10.1 | The first verb card asks "Who is doing it, and when?" before any ending has been shown in a card. **[code]** | The "meet" step (2.1) matters most here: show "How it is built" for a new form first, then ask. | Part of 2.1 |
| 10.2 | The back is 1,303 px tall on a phone, about one and a half screens. Next stays fixed at the bottom, so it is always in reach. **[measured]** The family table starts below the first screen. | Keep result, meaning, "How it is built" and the verse. Put "Other forms of this verb" behind one tap, or show only the nearest three forms. One idea per screen. | S to M, mockups |
| 10.3 | The verb set page shows solid and dotted marks under letters with no key. **[code] [seen]** | One line above the list: solid line = front letter, dotted line = ending. | S |
| 10.4 | Missed forms are not repeated, and the end screen is the same bare one. **[code]** | 5.1 and 6.1 fix both decks at once, because the review code is shared. | None extra |

### 11. Design notes on the card

- **The card is mostly air.** 398 px for one word, while the answers fall off the screen (3.1). The label "Pick the meaning" and the line "What does it mean?" say the same thing twice. **[measured] [seen]**
- **The thumb travels.** Turn over is mid-screen; the judging buttons land in a different place on each card (3.3). **[measured]**
- **"In lessons" is loud on the back.** Three underlined links and "and 4 more" take three lines on a phone and pull the eye from the word. It belongs behind "More about this word". **[seen]**
- **The finish is flat.** People remember the last moment of a task most. The end screen is a heading, two bullets and a button. A calm finish could show today's words in large Arabic with the bar a little further along. No confetti, no points. **[seen]**
- **What is good:** the dark Today block is the only dark thing on the home page, so the eye goes there; the highlighted word in the verse is clear; the review column is a comfortable width on a computer. **[seen]**

### 12. A Quran-specific idea

Other Quran word apps tie the words to what the learner already recites: the words of the prayer, or of the surah they are memorising (Understand Al-Qur'an, Tafahum, Lexayah, Kalaam, Word Quran). **[source]** The site could show on each surah page, for example, "You know 61 of 83 words in this surah" (made-up numbers) and offer the rest as a review. The sets stay frozen: it is a different way in to the same cards. Words outside the 1,000 have no card, so they would be listed, not reviewed. Effort L, mockups.

## My order

| Order | Change | Items | Effort |
|---|---|---|---|
| 1 | Repeat missed words in the same sitting, with reshuffled answers | 5.1, 3.5 | S to M |
| 2 | Uncover the Start button; key on the verb set page | 1.1, 10.3 | S |
| 3 | Meet new words before the question, 5 at a time (words and verbs) | 2.1, 2.2, 10.1 | M, mockups |
| 4 | Study view for the card screen: all answers in view, fixed buttons, tap to turn | 3.1 to 3.3, 4.5, 10.2 | M, mockups |
| 5 | End screen and home that look ahead | 6.1 to 6.3, 7.1 to 7.3, 7.6 | M, mockups |
| 6 | Skip what you know | 1.2 | M to L, mockups |
| 7 | Richer back: family, look-alikes, report link | 4.1 to 4.3 | M |
| 8 | Safer progress and dose: file backup, new-words choice | 8.1, 8.2 | M |
| 9 | Harder wrong answers, help for stubborn words | 3.4, 3.6, 5.3 | M |
| 10 | Words by surah | 12 | L, mockups |

## These would reopen a decision you made

I am not recommending these; they are listed so nothing is hidden.

- **Word audio** was put off until a source is found. The source exists; the terms are the open point (4.4).
- **Typing the answer** is how Quizlet, Lingvist and Memrise check recall. You ruled out Arabic typing. Typing the English meaning would not break that rule, but self-judging is good enough if 3.6 is added.
- **Accounts or sync.** The file backup (8.1) covers the main need without one.
- **Streaks.** The evidence gives no reason to add them.

## What I did not do

- No real learner was watched. The walk-through clicked answers by script, so it shows the screens and the flow, not how hard the words are.
- Checked in Chromium only. Safari on a real iPhone and Firefox are still not checked.
- The research pages were read by three research agents. I re-opened the sources behind the claims this report leans on most: Anki's lapse, learning-step, backlog and leech rules; the FSRS licence; the Quran.com word audio file; the Quran Foundation terms; WaniKani's stages and forecast; and the successive-relearning paper. The other study abstracts (Potts & Shanks, Rowland, Webb, Little & Bjork and others) were read by the agent, not by me.
- The design part used the critique checks from the `impeccable` skill, done by reading the screens. Its two-reviewer scoring and its overlay were not run.
- Effort sizes are estimates, not measured.

## Main sources

- Anki manual, deck options and leeches: https://docs.ankiweb.net/deck-options.html , https://docs.ankiweb.net/leeches.html
- FSRS benchmark and library: https://github.com/open-spaced-repetition/srs-benchmark , https://github.com/open-spaced-repetition/ts-fsrs
- Successive relearning (Dunlosky, Rawson and others): https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-successive-relearning-dunlosky-greve-badali-wissman-rawson.pdf
- Seabrooke et al. on guessing: https://research-information.bris.ac.uk/ws/files/170233459/Seabrooke_et_al_2018.pdf
- Kornell & Bjork 2008 on dropping cards: https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Kornell_Bjork_2008_Memory.pdf
- Quizlet on question formats: https://medium.com/tech-quizlet/selecting-question-formats-to-maximize-the-testing-effect-7917226a2667
- WaniKani knowledge base: https://knowledge.wanikani.com/wanikani/srs-stages/ , https://knowledge.wanikani.com/getting-started/widgets/review-forecast/ , https://knowledge.wanikani.com/widgets/recent-mistakes/
- Lingvist placement: https://lingvist.com/blog/is-there-a-map-for-learning-a-language/
- Busuu placement test: https://help.busuu.com/hc/en-us/articles/16526383831569-What-is-a-Placement-Test
- Brainscape on tapping the card: https://www.brainscape.com/academy/brainscape-in-app-gestures/
- Quran Foundation developer terms: https://api-docs.quran.foundation/legal/developer-terms/
- Streak thread on a Quran app: https://feedback.gtaf.org/board/p/option-to-completely-disable-or-hide-the-streak-counter
- Root meanings request: https://feedback.gtaf.org/quran/p/quranic-grammar-root-word-meaning-analysis
- Anki deck of Quran surface forms: https://ankiweb.net/shared/info/1786595606
- Quran word apps: https://getquranic.com/ , https://quranprogress.com/ , https://apps.apple.com/app/id6446328873 (Kalaam), https://apps.apple.com/us/app/id6757132321 (Tafahum), https://apps.apple.com/app/id6818822650 (Lexayah), https://apps.apple.com/app/id6823648451 (Word Quran)
