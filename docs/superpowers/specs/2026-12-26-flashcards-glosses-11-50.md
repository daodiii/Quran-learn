# Flashcards: meaning check for Sets 11–50 (words 201–1,000)

Status: **settled on 2026-12-27.** The owner chose Quran.com, with Sahih International first, as the reference. All 1,000
cards were read next to it. A script compared all 6,763 words under the example verses, and the 741 that shared no word
with it were read. 12 card meanings and 29 words changed, and "God" became "Allah". Where a meaning differs only in plainer words ("hide" for "conceal"), the plain word stays. Task R3 in `tasks/flashcards-todo.md`.

How it was checked: every card was read next to a line from the Quran. Where a word looked like it had two meanings, or
a wrong form, all its places in the corpus file were listed. Fixes are in `src/data/flashcards/overrides.json`, each
with its reason. The Arabic is always a real Quran spelling (a test checks this).

- 800 words: 14 to look at, 270 changed, 516 kept as they were.
- No meaning is longer than 45 characters.
- A meaning with ";" has two senses, and both are in the Quran.
- A verb whose form is not "he did" says so in brackets, for example "(they ask)".

## 1. The 14 doubtful ones, now settled

| # | Set | Arabic | Say it | Meaning on the card | Times | Example | Note |
|---|---|---|---|---|---|---|---|
| 329 | 17 | ٱسْتَوَىٰ | istawā | to be established above; to be equal | 35 | 20:5 | Sahih International, 20:5: "above the Throne established". |
| 366 | 19 | وَلَّىٰ | wallā | to turn, to turn away | 30 | 31:7 | To turn the face to (2:144) and to turn away (31:7). |
| 404 | 21 | هُنَّ | hunna | they (women) | 27 | 58:2 | Plain words instead of "3rd feminine plural". |
| 487 | 25 | مَا | mā | (extra mā: adds emphasis) | 21 | 89:16 | This mā adds emphasis and has no English word. Is the bracket clear enough? |
| 502 | 26 | ٱلْبَرِّ | al-barri | dry land; good, righteous | 21 | 6:59 | One card for two words the corpus files together: "land" (12 of 21) and "good, righteous" (9 of 21). |
| 576 | 29 | نِعْمَ | niʿma | how excellent! | 17 | 38:30 | A word of praise; the corpus calls it a verb. |
| 595 | 30 | هُمَا | humā | they two, both of them | 16 | 9:40 | Plain words instead of "dual". |
| 610 | 31 | يُؤْفَكُونَ | yuʾfakūna | to be deluded, turned away (they are) | 16 | 43:87 | Sahih International, 43:87: "deluded". Before that: Most uses are "they are turned away" (13 of 16); the other 3 are active, "to make up lies" (7:117). |
| 667 | 34 | عَدَلَ | ʿadala | to be fair; to treat as equal | 14 | 5:8 | "To be fair" in 5:8; "to treat others as equal to God" in 6:1. |
| 745 | 38 | مُعْجِزِينَ | muʿjizīna | those who can escape (Allah) | 12 | 24:57 | In the Quran nearly always with "not": they cannot escape God. |
| 848 | 43 | ٱلْجَبَّارُ | al-jabbāru | a tyrant; the Compeller (a name of Allah) | 10 | 14:15 | Sahih International, 59:23: "the Compeller". |
| 862 | 44 | ٱلْجِنَّةُ | al-jinnatu | the jinn; madness | 10 | 114:6 | "The jinn" in 114:6; "madness" in 23:25. |
| 969 | 49 | يَزَالُ | yazālu | (with "not") still, to keep on | 8 | 9:110 | Mostly used with "not", which together means "still" (9:110). |
| 988 | 50 | ٱلْمُحْصَنَٰتِ | al-muḥṣanāti | chaste women; married women | 8 | 24:23 | "Chaste" in 24:23, "married" in 4:24. |

## 2. Changed (270)

| # | Set | Arabic | Say it | Meaning on the card | Times | Example | Note |
|---|---|---|---|---|---|---|---|
| 203 | 11 | ءَاخَرَ | ākhara | other, another | 70 | 15:96 | was "other, another, someone or something else"; was أُخَرَ. The automatic face was a plural (ukhar). |
| 207 | 11 | ٱلرَّحْمَٰنُ | ar-raḥmānu | the Most Merciful | 57 | 55:1 | was "the Most Merciful, the one whose mercy is for all". Shorter. |
| 211 | 11 | وَلَٰكِنَّ | wa-lākinna | but, however | 57 | 43:78 | was لَٰكِنّ. It nearly always comes with wa. |
| 218 | 11 | ضَرَبَ | ḍaraba | to strike; to give an example; to travel | 55 | 43:57 | was "to strike; also to give an example, or to travel". Shorter. |
| 220 | 11 | أَقَامَ | aqāma | to keep up, to establish (the prayer) | 54 | 8:3 | was "to keep up, to set up and do properly ("keep up the prayer")". Shorter. |
| 229 | 12 | ٱلْمُجْرِمُ | al-mujrimu | wrongdoer, guilty person | 52 | 70:11 | was "wrongdoer, a person who does evil or breaks the law". Shorter. |
| 240 | 12 | ٱلْمُتَّقِينَ | al-muttaqīna | the righteous, those who fear Allah | 49 | 15:45 | Sahih International: "the righteous" (15:45). Before that: was "those who guard themselves against wrong". Clearer on its own. |
| 243 | 13 | يَعْقِلُونَ | yaʿqilūna | to use one's mind (they think) | 49 | 29:35 | was "to think things through, to use one's mind"; was نَعْقِلُ. Its best-known form. |
| 250 | 13 | ٱلسَّاعَةُ | as-sāʿatu | the Hour (the Last Day); a moment | 48 | 54:1 | was "the Hour". Says which hour. |
| 255 | 13 | أَبٌ | abun | father | 46 | 80:35 | was *ab*. The ending was missing from the transliteration. |
| 258 | 13 | ٱلْإِيمَٰنُ | al-īmānu | faith, belief and trust in Allah | 45 | 40:10 | was *al-ʾīmānu*. Stray hamza sign. |
| 260 | 13 | أُو۟لِى | ūlī | those who have, owners of | 45 | 73:11 | was "owners of, people who have something ("people of understanding")". Shorter. |
| 261 | 14 | ذَرْهُمْ | dharhum | to leave alone, to let be (leave them!) | 45 | 15:3 | was "to leave alone, to let be"; was تَذَرُ. The command is its best-known form. |
| 264 | 14 | شَهِدَ | shahida | to witness, to be present | 44 | 41:20 | was "to witness, to see and speak the truth about something". Shorter; both senses occur (2:185). |
| 265 | 14 | مُشْرِكٌ | mushrikun | one who worships others beside Allah | 44 | 24:3 | was "one who sets partners beside God". Clearer. |
| 270 | 14 | ٱلْحَمْدُ | al-ḥamdu | praise, thanks | 43 | 1:2 | was "praise, thanks given to someone for what is good". Shorter. |
| 272 | 14 | إِسْرَٰٓءِيلَ | isrāʾīla | Israel, a name of the prophet Yaqub | 43 | 26:59 | was "Israel"; was إِسْرَائِيل. Quran spelling. |
| 273 | 14 | أَغْنَىٰ | aghnā | to be of use to; to make rich | 43 | 53:48 | was "to be of use, to help or save". 53:48 means "to make rich". |
| 275 | 14 | سَبَّحَ | sabbaḥa | to glorify Allah | 42 | 87:1 | was "to glorify God, to say He is far above any fault". Shorter. |
| 277 | 14 | ٱسْتَطَاعَ | istaṭāʿa | to be able to | 42 | 3:97 | was "to be able, to have the power to do something". Shorter. |
| 286 | 15 | عَذَّبَ | ʿadhdhaba | to punish | 41 | 88:24 | was "to punish, to make someone suffer for what they did". Shorter. |
| 287 | 15 | تَرَكَ | taraka | to leave, to leave behind | 40 | 2:180 | was "to leave, to go away from something". Fits 2:180. |
| 290 | 15 | نُرِىٓ | nurī | to show (We show) | 40 | 6:75 | was "to show, to let someone see". Matches the form shown. |
| 292 | 15 | لَوْلَآ | lawlā | why not…? if only | 40 | 68:28 | was "why not, if only". Tells the two lawlā cards apart. |
| 300 | 15 | أَلَآ | alā | listen! surely | 39 | 37:151 | was "pay attention, indeed". It is a call for attention. |
| 302 | 16 | مُسْلِم | muslim | Muslim, one who submits to Allah | 39 | 68:35 | was "a Muslim, someone who gives themselves to God". Shorter. |
| 314 | 16 | فَاسِق | fāsiq | one who openly disobeys Allah | 37 | 49:6 | was "someone who openly breaks God's rules". Clearer. |
| 315 | 16 | يَحْزَنُونَ | yaḥzanūna | to grieve, to be sad (they grieve) | 37 | 10:62 | was "to grieve, to feel sad"; was تَحْزَنْ. Its most common form. |
| 317 | 16 | ٱلْكُفْرَ | al-kufra | disbelief; ingratitude | 37 | 3:177 | was "disbelief, rejecting the truth, also ungratefulness". Shorter. |
| 318 | 16 | بِئْسَ | biʾsa | how bad! what a bad… | 37 | 11:99 | was "to be bad, to be wretched". It is a cry of blame, not "to be bad". |
| 322 | 17 | صَدَّ | ṣadda | to turn away, to keep others away | 37 | 4:55 | was "to block, to turn people away from something". Both uses occur (4:55). |
| 324 | 17 | رَدَّ | radda | to send back, to return | 36 | 95:5 | was "to send back, to push away". "Push away" is not its Quran use. |
| 326 | 17 | سَيِّـَٔاتُ | sayyiʾātu | bad deeds, wrong things people do | 36 | 16:34 | was *sayyiātu*. Hamza missing. |
| 327 | 17 | ذُوقُوا۟ | dhūqū | to taste (taste!) | 36 | 51:14 | was "to taste, to feel or go through something"; was ذُقْ. Its most common form. |
| 330 | 17 | سَجَدَ | sajada | to prostrate, to bow to the ground | 35 | 53:62 | was "to bow down, to put the forehead on the ground". Shorter. |
| 334 | 17 | لَوْلَآ | lawlā | if it were not for | 35 | 8:68 | was "if not, if it were not for". Tells the two lawlā cards apart. |
| 339 | 17 | مُرْسَل | mursal | messenger, one who is sent | 35 | 7:75 | was "messenger, someone who is sent". Shorter. |
| 347 | 18 | ٱلْحَرَامُ | al-ḥarāmu | sacred; forbidden | 33 | 2:149 | was "forbidden, or sacred and not to be violated". As agreed in the list of joins. |
| 356 | 18 | نَهَىٰ | nahā | to forbid, to stop someone | 32 | 96:9 | was "to forbid, to stop someone from doing something". Shorter. |
| 357 | 18 | عَٰقِبَةُ | ʿāqibatu | the end result, the outcome | 32 | 37:73 | was "the end result, how things turn out in the end". Shorter. |
| 359 | 18 | حَيْثُ | ḥaythu | where, wherever | 31 | 7:182 | was "where, in the place that". Shorter. |
| 363 | 19 | وَٰحِدَةٌ | wāḥidatun | one, a single one (feminine) | 31 | 79:13 | was "one, a single one (for a female or a thing)". Shorter. |
| 367 | 19 | عَسَىٰٓ | ʿasā | perhaps, it may be that | 30 | 27:72 | was "may it be, perhaps". Shorter. |
| 382 | 20 | سِحْرٌ | siḥrun | magic | 28 | 37:15 | was "magic, using hidden tricks to fool people". Shorter. |
| 383 | 20 | ٱلْمَسْجِدِ | al-masjidi | mosque, a place of prayer | 28 | 72:18 | was "a mosque, a place where people bow down to God". Shorter. |
| 384 | 20 | ذُرِّيَّةٌ | dhurriyyatun | children, descendants | 28 | 3:34 | was "children and later family, your descendants". Shorter. |
| 385 | 20 | ٱلْمَصِيرُ | al-maṣīru | destination, the final return | 28 | 50:43 | was "where everyone ends up, the final return". Shorter. |
| 392 | 20 | رَحِمَ | raḥima | to have mercy on | 28 | 44:42 | was "to show mercy, to be kind and caring to someone". Shorter. |
| 394 | 20 | تَعَٰلَىٰ | taʿālā | to be high above all; "come!" (taʿālaw) | 28 | 16:3 | was "to be high and great, or to come here ("come!")". The corpus counts both words here. |
| 395 | 20 | أَصْبَحَ | aṣbaḥa | to become; to wake up in the morning | 28 | 67:30 | was "to become, to wake up and find oneself in a state". Shorter. |
| 397 | 20 | سَوَآءٌ | sawāʾun | the same, equal; the middle | 27 | 37:55 | was "the same, equal, alike". 37:55 means "the middle". |
| 401 | 21 | عَصَوا۟ | ʿaṣaw | to disobey (they disobeyed) | 27 | 5:78 | was "to disobey, to go against an order"; was عَصَا. The dictionary form looked like ʿaṣā "staff". |
| 406 | 21 | جَٰهَدَ | jāhada | to strive, to struggle for Allah's cause | 27 | 29:6 | was "to strive hard, to struggle for God's cause". Shorter. |
| 412 | 21 | مَاذَا | mādhā | what? | 26 | 12:71 | was "what? asks about a thing". Shorter. |
| 419 | 21 | زَيَّنَ | zayyana | to make something look beautiful | 26 | 47:14 | was "to make something look beautiful and attractive". Shorter. |
| 422 | 22 | ثَمُودُ | thamūdu | Thamud, the people of the prophet Salih | 26 | 26:141 | was "Thamud, an ancient people". Says who they are. |
| 424 | 22 | خَلَا | khalā | to pass away, to go by; to be alone | 25 | 35:24 | was "to be alone, or to pass away". "Pass away" is the more common sense. |
| 426 | 22 | ءَادَمُ | ādamu | Adam, the first human and prophet | 25 | 2:37 | was آدَم. Quran spelling. |
| 430 | 22 | بَأْسٌ | baʾsun | might, punishment; harm | 25 | 27:33 | was "hardship, fighting, harm". Its main Quran uses (40:84, 57:25). |
| 431 | 22 | قَدَرَ | qadara | to be able; to measure out, to limit | 25 | 54:12 | was "to be able, to have the power to do something". Both senses occur (54:12, 13:26). |
| 435 | 22 | إِيَّاكَ | iyyāka | (You) alone: iyyā + "you", for stress | 24 | 1:5 | was "short ending joined to a word, meaning "him, you, us", to stress who"; was إِيَّا. iyyā never stands alone; iyyāka is its best-known form. |
| 436 | 22 | كَادَ | kāda | almost, to be about to | 24 | 25:42 | was "to almost do something, to be about to". Shorter. |
| 445 | 23 | وَكِيلٌ | wakīlun | guardian, one trusted with everything | 24 | 39:62 | was "someone you trust to look after your affairs". Shorter. |
| 447 | 23 | عَادٌ | ʿādun | Aad, the people of the prophet Hud | 24 | 26:123 | was "Aad, an ancient people sent the prophet Hud". Says who they are. |
| 450 | 23 | إِمَّا | immā | either… or; if ever | 23 | 23:93 | was "either, or". Both uses are in the corpus entry (23:93). |
| 452 | 23 | سَاجِد | sājid | one who prostrates | 23 | 7:120 | was "someone who bows down to God, face to the ground". Shorter. |
| 454 | 23 | ٱلْيَتِيمَ | al-yatīma | an orphan | 23 | 93:9 | was "an orphan, a child who has lost a parent". Shorter. |
| 455 | 23 | ٱلْمِسْكِينَ | al-miskīna | a poor person, someone in need | 23 | 74:44 | was "a poor person who has very little"; was مَسَٰكِينَ. The automatic face was the plural. |
| 456 | 23 | لَعَنَ | laʿana | to curse | 23 | 33:64 | was "to curse, to ask for someone to be shut out from God's mercy". Shorter. |
| 458 | 23 | شَهَٰدَةُ | shahādatu | testimony, witness; what can be seen | 23 | 24:4 | was "a witness, saying what you saw or know". Second sense in "the unseen and the seen". |
| 461 | 24 | فَتَنُوا۟ | fatanū | to test, to put through a trial (they tested) | 23 | 85:10 | was "to test, to put to the trial"; was فَتَنُ. Only occurs with an ending. |
| 463 | 24 | ذِكْرَىٰ | dhikrā | a reminder | 23 | 26:209 | was "a reminder, something that makes you remember". Shorter. |
| 466 | 24 | خَلْفَهُمْ | khalfahum | behind, after (behind them) | 22 | 8:57 | was "behind, after, the back"; was خَلْفٌ. The automatic face (khalfun, 19:59) means "later people". |
| 467 | 24 | بَلَىٰ | balā | yes indeed! (answers "not") | 22 | 75:4 | was "yes, indeed". Clearer on its own. |
| 472 | 24 | يَرْجُوا۟ | yarjū | to hope, to hope for something | 22 | 29:5 | was *yarjūā*. The last alif is silent. |
| 481 | 25 | سَخَّرَ | sakhkhara | to make something serve, to put to use | 22 | 45:12 | was "to put under someone's control, to make useful to them". Shorter. |
| 485 | 25 | ٱلْأَعْمَىٰ | al-aʿmā | blind | 21 | 80:2 | was "blind, someone who cannot see"; was *al-ʾaʿmā*. Stray hamza sign. |
| 486 | 25 | يَمْشِى | yamshī | to walk (he walks) | 21 | 67:22 | was "to walk, to go on foot"; was مَشَ. The dictionary form is a cut-off stem. |
| 490 | 25 | ٱلطَّيِّبَٰتُ | aṭ-ṭayyibātu | good and pure things | 21 | 23:51 | was "good and clean things, things that are pure". Shorter. |
| 493 | 25 | أَحْسَنَ | aḥsana | to do good, to do something well | 21 | 32:7 | was "to do good, to do something in a beautiful way". Shorter. |
| 497 | 25 | مُسَمًّى | musamman | set, fixed, named | 21 | 20:129 | was *musamm*. Ending missing from the transliteration. |
| 499 | 25 | شَاهِدٌ | shāhidun | a witness | 21 | 12:26 | was "a witness, someone who sees and speaks to it". Shorter. |
| 500 | 25 | ٱلْمُكَذِّبِينَ | al-mukadhdhibīna | those who deny the truth | 21 | 68:8 | was "people who say the truth is false, who deny it". Shorter. |
| 505 | 26 | سَعَىٰ | saʿā | to strive, to hurry | 20 | 79:35 | was "to strive, to hurry and make an effort". Shorter. |
| 506 | 26 | كَلَّمَ | kallama | to speak to someone | 20 | 13:31 | was "to speak to someone, to talk with them". Shorter. |
| 509 | 26 | بَلَوْنَٰهُمْ | balawnāhum | to test (We tested them) | 20 | 68:17 | was "to test, to try someone out"; was يَبْلَىٰ. yablā (20:120) is another verb, "to wear out". |
| 511 | 26 | أَمِنَ | amina | to feel safe; to trust | 20 | 2:283 | was "to feel safe, to be free from fear". Second sense in 2:283. |
| 514 | 26 | لَدَى | ladā | with, at, near | 20 | 50:23 | was لَدَي. The dictionary form is cut off. |
| 515 | 26 | ظُلْمَ | ẓulma | wrongdoing, injustice | 20 | 40:17 | was "wrongdoing, being unfair or cruel to others". Shorter. |
| 517 | 26 | يُقْسِمُ | yuqsimu | to swear, to take an oath | 20 | 30:55 | was "to swear, to make a strong promise by a name". Shorter. |
| 520 | 26 | حَمِيمٌ | ḥamīmun | boiling water; close friend | 20 | 44:46 | was "boiling water, or a close friend". As agreed in the list of joins. |
| 521 | 27 | حَقَّ | ḥaqqa | to come true, to be due | 20 | 36:7 | was "to be true, to be right and proven". Fits 36:7. |
| 531 | 27 | ٱلْفَوْزُ | al-fawzu | success, winning | 19 | 37:60 | was "success, winning, getting what you hoped for". Shorter. |
| 532 | 27 | يَفْقَهُ | yafqahu | to understand | 19 | 20:28 | was "to understand, to really get it". Shorter. |
| 534 | 27 | اسْتَعْجَلَ | istaʿjala | to ask to hurry, to want something sooner | 19 | 26:204 | was "to ask for something to come faster, to rush". Shorter. |
| 535 | 27 | زِينَةُ | zīnatu | decoration, beauty | 19 | 37:6 | was "decoration, beauty that makes something attractive". Shorter. |
| 542 | 28 | مَتَّعْنَا | mattaʿnā | to let someone enjoy (We let them enjoy) | 18 | 15:88 | was "to let someone enjoy something for a while"; was مَتَّعْ. Only occurs with an ending. |
| 543 | 28 | دَآبَّةُ | dābbatu | a living creature, an animal | 18 | 45:4 | was "a creature that moves on the earth". Clearer. |
| 547 | 28 | تُخْفِى | tukhfī | to hide, to keep secret | 18 | 40:19 | was "to be hidden, to keep something secret". The form shown is active. |
| 550 | 28 | ذُكِّرَ | dhukkira | to be reminded (he was reminded) | 18 | 32:22 | was "to remind, to warn someone gently". The form shown is passive. |
| 551 | 28 | مَوْلَى | mawlā | protector, master | 18 | 8:40 | was "a protector, a master, one you can depend on". Shorter. |
| 553 | 28 | لَدُن | ladun | from, from the presence of | 18 | 27:6 | was "from with, from the presence of". "From with" is not English. |
| 555 | 28 | ٱلْمُنكَرِ | al-munkari | what is wrong, evil | 18 | 5:79 | was "something wrong that people should not do". Shorter. |
| 558 | 28 | إِنسٌ | insun | humankind, people (not jinn) | 18 | 55:74 | was "humankind, people (as opposed to jinn)". Shorter. |
| 560 | 28 | أَنْعَمَ | anʿama | to bless, to show favour | 17 | 4:72 | was "to bless someone with a favor, to give kindly". Shorter. |
| 561 | 29 | ٱلْمُهْتَدُونَ | al-muhtadūna | those who are rightly guided | 17 | 36:21 | was "those who are rightly guided, who are on the right path". Shorter. |
| 563 | 29 | أَغْرَقْنَا | aghraqnā | to drown someone (We drowned) | 17 | 26:66 | was "to drown, to sink someone in water"; was أُغْرِقُ. Only occurs with an ending. |
| 568 | 29 | إِسْحَٰقَ | isḥāqa | Isaac, the prophet Ishaq | 17 | 21:72 | was إِسْحَاق. Quran spelling. |
| 571 | 29 | ٱلتَّقْوَىٰ | at-taqwā | taqwa, being mindful of Allah | 17 | 22:32 | was "taqwa". Clearer on its own. |
| 577 | 29 | تَأْوِيلُ | taʾwīlu | meaning, interpretation; the outcome | 17 | 12:101 | was "the final meaning, what something turns out to be". Fits 12:101 and 7:53. |
| 581 | 30 | إِذَا | idhā | then suddenly | 17 | 7:135 | was "when, then suddenly, if". Tells the two idhā cards apart. |
| 582 | 30 | ٱلْحُسْنَىٰ | al-ḥusnā | the best, the most beautiful | 17 | 20:8 | was "the best result, the most beautiful reward". Also al-asmāʾ al-ḥusnā (20:8). |
| 584 | 30 | فَصَّلَ | faṣṣala | to explain in detail | 17 | 6:119 | was "to explain in detail, to make clear step by step". Shorter. |
| 586 | 30 | حَوْلَ | ḥawla | around | 16 | 19:68 | was "around, surrounding, all about something"; was ٱلْحَوْلِ. The automatic face (al-ḥawli, 2:240) means "the year". |
| 588 | 30 | أَنۢبَتَ | anbata | to make something grow | 16 | 80:27 | was "to make something grow, to bring plants out of the ground". Shorter. |
| 591 | 30 | أَظْلَمُ | aẓlamu | more unjust, the greatest wrongdoer | 16 | 53:52 | was "more unfair, doing more wrong than anyone". Shorter. |
| 593 | 30 | أَتَمَّ | atamma | to complete, to perfect | 16 | 9:32 | was "to complete, to finish fully, to make perfect". Shorter. |
| 594 | 30 | يَعْقُوبَ | yaʿqūba | Jacob, the prophet Yaqub | 16 | 19:6 | was "Jacob, a prophet, son of Isaac". Same style as the other prophets. |
| 597 | 30 | أَلْبَٰب | albāb | minds, understanding | 16 | 40:54 | was "minds, people who use their understanding". The word means minds, not people. |
| 601 | 31 | بَسَطَ | basaṭa | to stretch out, to give plenty | 16 | 42:27 | was "to stretch out, to spread wide, to give more". Shorter. |
| 602 | 31 | دَاوُۥدُ | dāwūdu | David, the prophet and king Dawud | 16 | 38:17 | was "David, a prophet and king"; was *dāwudu*. The long ū was missing. |
| 608 | 31 | ٱلسَّعِيرِ | as-saʿīri | a blazing fire | 16 | 67:11 | was "a blazing fire, a flame that burns fiercely". Shorter. |
| 612 | 31 | فُؤَادُ | fuʾādu | the heart | 16 | 53:11 | was "the heart, the deep inner place of feeling". Shorter. |
| 613 | 31 | ٱلْمِيزَانَ | al-mīzāna | a scale, a balance | 16 | 55:7 | was "a scale for weighing, a balance, a fair measure". Shorter. |
| 616 | 31 | يُفْسِدُ | yufsidu | to spread corruption, to ruin | 15 | 2:30 | was "to spread harm and corruption, to ruin things". Shorter. |
| 617 | 31 | تُبْدُونَ | tubdūna | to show openly, to reveal (you show) | 15 | 5:99 | was "to show openly, to reveal"; was يُبْدِىَ. Only occurs with an ending. |
| 621 | 32 | ٱعْتَدَىٰ | iʿtadā | to go too far, to break the limits | 15 | 2:194 | was "to go too far, to cross the line and treat others unfairly". Shorter. |
| 622 | 32 | ٱلنَّصَٰرَىٰ | an-naṣārā | Christians | 15 | 2:135 | was "Christians, followers of Jesus"; was نَصْرَانِيّ. The plural is 14 of its 15 uses. |
| 625 | 32 | مِلَّةَ | millata | religion, the way of a people | 15 | 38:7 | was "a faith, the religion and way of a people". Shorter. |
| 629 | 32 | تَعِظُونَ | taʿiẓūna | to advise, to warn (you advise) | 15 | 7:164 | was "to advise with care, to remind someone to do right"; was وَعَظْ. Matches the form shown. |
| 631 | 32 | غَلَبَتْ | ghalabat | to win, to overcome (it overcame) | 15 | 30:2 | was "to win, to overcome, to get the upper hand"; was يَغْلِبْ. Past form as the Quran writes it. |
| 632 | 32 | أَتْبَعَ | atbaʿa | to follow, to make follow | 15 | 18:89 | was "to make something follow, to send one thing after another". Fits 18:89. |
| 634 | 32 | ٱلْبَلَٰغُ | al-balāghu | passing on the message | 15 | 36:17 | was "a message delivered, passing on the word clearly". Shorter. |
| 635 | 32 | غَرَّ | gharra | to fool, to deceive | 15 | 8:49 | was "to fool someone, to trick them with false hope". Shorter. |
| 643 | 33 | مُسْرِفٌ | musrifun | one who goes too far, wasteful | 15 | 40:34 | was "someone who goes too far, wasting or overdoing things". Shorter. |
| 644 | 33 | تَنزِيلُ | tanzīlu | a sending down, revelation | 15 | 36:5 | was "a sending down, the revelation sent from God". Shorter. |
| 645 | 33 | ضَآلّ | ḍāll | one who is lost, astray | 14 | 93:7 | was "someone who is lost, who has wandered off the right way". Shorter. |
| 646 | 33 | لَقُوا۟ | laqū | to meet (they met) | 14 | 2:14 | was "to meet, to come face to face with"; was يَلْقَ. The dictionary form is a cut-off stem. |
| 648 | 33 | سَوَّىٰ | sawwā | to shape, to put in good order | 14 | 79:28 | was "to shape and make even, to put in good order". Shorter. |
| 651 | 33 | عَدْلٌ | ʿadlun | justice, fairness; a ransom | 14 | 16:90 | was "justice, being fair to everyone". 2:123 means "a ransom". |
| 653 | 33 | يُخْلِفُ | yukhlifu | to break a promise | 14 | 30:6 | was "to break a promise, to fail to keep your word". Shorter. |
| 655 | 33 | لَعْنَةُ | laʿnatu | a curse | 14 | 15:35 | was "a curse, being sent away from God's mercy". Shorter. |
| 659 | 33 | ٱلْبَلَدِ | al-baladi | a town, a land | 14 | 95:3 | was "a town, a land or a country"; was ٱلْبِلَٰدِ. The automatic face was the plural. |
| 665 | 34 | كَفَّرَ | kaffara | to wipe away sins | 14 | 47:2 | was "to wipe away wrongs, to forgive and cover sins". Shorter. |
| 669 | 34 | أَعْتَدْنَا | aʿtadnā | to prepare (We have prepared) | 14 | 76:4 | was "to get ready, to prepare something in advance"; was أَعْتَدَتْ. Nearly always this form. |
| 671 | 34 | يَٰلَيْتَ | yā layta | if only! I wish | 14 | 36:26 | was "if only, I wish"; was لَيْت. It nearly always comes with yā. |
| 676 | 34 | أَمِينٌ | amīnun | trustworthy; safe | 14 | 81:21 | was "trustworthy, someone you can rely on". 95:3 means "safe". |
| 677 | 34 | ٱلْمَدِينَةِ | al-madīnati | city; Medina | 14 | 15:67 | was "city, town". As agreed in the list of joins. |
| 682 | 35 | شَفَٰعَةٌ | shafāʿatun | speaking up for someone, intercession | 13 | 74:48 | was "speaking up for someone, asking for them to be forgiven". Shorter. |
| 683 | 35 | حَرْثٌ | ḥarthun | crops, farmland | 13 | 2:205 | was "farmland and its crops, what you plant and harvest". Shorter. |
| 688 | 35 | رِضْوَٰنَ | riḍwāna | Allah's pleasure, His approval | 13 | 3:162 | was "God's pleasure, His approval and good will". Shorter. |
| 695 | 35 | يَصْلَى | yaṣlā | to enter the fire, to burn | 13 | 87:12 | was "to burn, to enter the fire and be burned". Shorter. |
| 696 | 35 | وَرِثَ | waritha | to inherit | 13 | 19:80 | was "to inherit, to receive what someone leaves behind". Shorter. |
| 697 | 35 | زَعَمَ | zaʿama | to claim without proof | 13 | 64:7 | was "to claim, to say something is so without proof". Shorter. |
| 700 | 35 | مَكَّنَّا | makkannā | to settle, to give power to (We established) | 13 | 18:84 | was "to give someone a firm place and the power to act"; was مَكَّ. The dictionary form is a cut-off stem. |
| 708 | 36 | صُمٌّ | ṣummun | deaf (many) | 12 | 2:18 | was "deaf"; was أَصَمّ. The plural is 11 of its 12 uses. |
| 709 | 36 | يَقْطَعُونَ | yaqṭaʿūna | to cut, to cut off (they cut off) | 12 | 69:46 | was "to cut off, to break apart"; was قُطِعَ. Active form; only occurs with an ending. |
| 710 | 36 | ٱلتَّوَّابُ | at-tawwābu | the One who accepts repentance | 12 | 24:10 | was "one who forgives and accepts people when they return to Him". Clearer. |
| 711 | 36 | أَدْنَىٰٓ | adnā | nearer, lower, less | 12 | 53:9 | was "nearer or lower, less or smaller". Shorter. |
| 715 | 36 | ٱلْإِحْسَٰنُ | al-iḥsānu | doing good, doing things well and kindly | 12 | 55:60 | was *al-ʾiḥsānu*. Stray hamza sign. |
| 716 | 36 | مَنَعَ | manaʿa | to stop, to hold back | 12 | 17:94 | was "to stop someone from doing something, to hold back". Shorter. |
| 717 | 36 | إِمَامٍ | imāmin | leader, example; a record | 12 | 2:124 | was "a leader, someone people follow". 36:12 means "a record". |
| 718 | 36 | إِسْمَٰعِيلَ | ismāʿīla | Ishmael, the prophet Ismail | 12 | 38:48 | was "Ishmael, a prophet, son of Abraham"; was إِسْمَاعِيل. Quran spelling. |
| 719 | 36 | زَكَّىٰ | zakkā | to purify | 12 | 91:9 | was "to make pure and clean, to help someone grow better". Shorter. |
| 720 | 36 | ٱصْطَفَىٰٓ | iṣṭafā | to choose | 12 | 37:153 | was "to choose, to pick someone out as special". Shorter. |
| 721 | 37 | حَنِيف | ḥanīf | one who inclines to the truth, upright | 12 | 10:105 | Sahih International: "inclining toward truth" (6:79). Before that: was "someone who turns away from false gods to worship God alone". Shorter. |
| 722 | 37 | يُنظَرُونَ | yunẓarūna | to be given more time (they are) | 12 | 2:162 | was "to be given more time, to be spared for now"; was يُنْظَرُ. Nearly always this passive form. |
| 725 | 37 | أَرْحَامُ | arḥāmu | wombs; family ties | 12 | 3:6 | was "wombs, family ties through the mother". Two senses. |
| 728 | 37 | ٱلْإِنجِيلَ | al-injīla | the Gospel, the book given to Isa | 12 | 5:47 | was "the Gospel, the book given to Jesus"; was *al-ʾinjīla*. Stray hamza sign. |
| 729 | 37 | صَلَّىٰ | ṣallā | to pray; to send blessings | 12 | 96:10 | was "to pray, or to ask God to bless". Shorter. |
| 734 | 37 | يُخْزِى | yukhzī | to disgrace, to shame | 12 | 66:8 | was "to shame someone, to bring them low in front of others". Shorter. |
| 736 | 37 | يَحْلِفُونَ | yaḥlifūna | to swear an oath (they swear) | 12 | 9:62 | was "to swear, to promise with an oath"; was حَلَفْ. Only occurs with an ending. |
| 739 | 37 | بَرِىٓءٌ | barīʾun | free of, having no part in | 12 | 26:216 | was "free of blame, clear of any wrong". Fits 26:216. |
| 747 | 38 | أَوْرَثَ | awratha | to make someone inherit | 12 | 26:59 | was "to make someone the heir, to hand down to them". Shorter. |
| 750 | 38 | مَسَٰكِنِ | masākini | homes, places to live | 12 | 14:45 | was "a home, a place where people live". The form shown is plural. |
| 751 | 38 | ٱسْتَـْٔذَنَ | istaʾdhana | to ask permission | 12 | 24:59 | was "to ask permission, to ask for leave"; was *istadhana*. Hamza missing. |
| 754 | 38 | طَغَىٰ | ṭaghā | to go too far, to rebel | 12 | 79:37 | was "to go too far, to rebel against what is right". Shorter. |
| 755 | 38 | سَلَكَ | salaka | to put in, to make go along | 12 | 71:20 | was "to make something go in, to lead it through". Shorter. |
| 756 | 38 | نُطْفَةً | nuṭfatan | a drop of fluid (the start of life) | 12 | 53:46 | was "a tiny drop of fluid, the start of a human life". Shorter. |
| 759 | 38 | إِبْلِيسُ | iblīsu | Iblis, the devil | 11 | 26:95 | was "Iblis, the devil who refused to bow to Adam". Shorter. |
| 762 | 39 | تَلْبِسُونَ | talbisūna | to mix up, to confuse; to wear | 11 | 3:71 | was "to mix up, to make truth unclear"; was لَبَسْ. The corpus counts labasa (mix up) and labisa (wear) here. |
| 763 | 39 | هَادُوا۟ | hādū | to be Jewish (those who are Jews) | 11 | 4:160 | was "to become Jewish, to follow Judaism"; was هَادُ. Nearly always alladhīna hādū. |
| 764 | 39 | هُزُوًا | huzuwan | mockery, a joke | 11 | 18:106 | was "mockery, making fun of something"; was هُزُو. Every use has this ending. |
| 765 | 39 | خِزْىٌ | khizyun | disgrace, shame | 11 | 39:26 | was "shame, being brought low in front of others". Shorter. |
| 766 | 39 | ٱلْبَغْىُ | al-baghyu | injustice, going too far | 11 | 42:39 | was "going too far against others, treating them unfairly". Shorter. |
| 767 | 39 | عَٰهَدَ | ʿāhada | to make a promise, an agreement | 11 | 9:75 | was "to make a firm agreement, to promise with a pledge". Shorter. |
| 770 | 39 | وَصَّىٰ | waṣṣā | to instruct, to urge | 11 | 42:13 | was "to tell someone firmly what to do, to give a charge". Shorter. |
| 772 | 39 | مُخْلِص | mukhliṣ | sincere, giving faith to Allah alone | 11 | 39:14 | was "someone who is sincere, pure in faith for God alone". Shorter. |
| 774 | 39 | ٱلْعِدَّةَ | al-ʿiddata | a number of days; a waiting time | 11 | 33:49 | was "a counted period, such as the waiting time after divorce". Also the number of months (9:36). |
| 776 | 39 | أَعْجَبَ | aʿjaba | to please, to amaze | 11 | 57:20 | was "to please, or to impress you so much that you are amazed". Shorter. |
| 778 | 39 | ٱلْعِزَّةُ | al-ʿizzatu | might, honour | 11 | 37:180 | was "honor and strength, a proud and mighty standing". Shorter. |
| 783 | 40 | قَدَرٍ | qadarin | a set measure, what Allah has decided | 11 | 77:22 | was "a set measure, what God has fixed for something". Shorter. |
| 785 | 40 | كَثِيرَةٌ | kathīratun | many, a lot of (feminine) | 11 | 56:32 | was "many, a lot of". Tells it apart from kathīr. |
| 789 | 40 | إِحْدَى | iḥdā | one of (feminine) | 11 | 35:42 | was "one of them (for a female or feminine thing)". Shorter. |
| 791 | 40 | ٱلْمَسِيحُ | al-masīḥu | the Messiah, a title of Isa | 11 | 4:172 | was "the Messiah, a title of Jesus". Shorter. |
| 792 | 40 | أَوْلَىٰ | awlā | closer, more worthy; "woe to you!" | 11 | 33:6 | was "more deserving, closer to, better suited". 75:34 means "woe to you". |
| 794 | 40 | نَجْوَىٰٓ | najwā | a private talk, secret talk | 11 | 20:62 | was "a private talk, a secret meeting between people". Shorter. |
| 796 | 40 | ٱلْهَوَىٰ | al-hawā | desire, whim | 11 | 53:3 | was "what you want for yourself, your own desires and whims"; was هَوَآءٌ. The automatic face (14:43) means "empty"; 10 of 11 uses are al-hawā. |
| 797 | 40 | طَبَعَ | ṭabaʿa | to seal, to close up | 11 | 16:108 | was "to seal, to close up so nothing gets in". Shorter. |
| 798 | 40 | شِيعَةٍ | shīʿatin | a group, a party | 11 | 19:69 | was "a group of people who take the same side". Shorter. |
| 799 | 40 | ٱلنَّخْلِ | an-nakhli | date palms | 11 | 54:20 | was "a palm tree, a date palm". Shorter. |
| 800 | 40 | شُعَيْبٌ | shuʿaybun | Shuayb, the prophet sent to Madyan | 11 | 26:177 | was "Shuayb, a prophet sent to the people of Midian". Shorter. |
| 802 | 41 | عَدْنٍ | ʿadnin | Eden (the gardens of Eden) | 11 | 38:50 | was "Eden, the gardens of paradise". Shorter. |
| 804 | 41 | أَنَابَ | anāba | to turn back to Allah | 11 | 38:34 | was "to turn back to God, to return to Him in sorrow". Shorter. |
| 807 | 41 | مَجْنُونٌ | majnūnun | mad, out of his mind | 11 | 37:36 | was "someone called mad, a person thought to be out of their mind". Shorter. |
| 816 | 41 | فَسَقَ | fasaqa | to disobey Allah openly | 10 | 6:49 | was "to do wrong, to step outside God's rules". Shorter. |
| 818 | 41 | ٱلطُّورِ | aṭ-ṭūri | the Mount (Sinai), a mountain | 10 | 19:52 | was "a mountain, especially Mount Sinai". Shorter. |
| 819 | 41 | أَعُوذُ | aʿūdhu | to seek safety with (I seek) | 10 | 113:1 | was "to seek shelter, to run to someone for safety". Matches the form shown. |
| 820 | 41 | ٱلْجَاهِلُ | al-jāhilu | ignorant, foolish | 10 | 2:273 | was "a person who does not know, or who acts foolishly". Shorter. |
| 836 | 42 | مِا۟ئَةَ | miʾata | a hundred | 10 | 37:147 | was "hundred, 100"; was *miāʾata*. Hamza missing. |
| 839 | 42 | يُولِجُ | yūliju | to make one thing pass into another | 10 | 57:6 | was "to make something go into something else ("night into day")". Used of night and day. |
| 840 | 42 | مُحْضَرُونَ | muḥḍarūna | those who are brought forward | 10 | 36:32 | was "someone brought forward and made to be present"; was مُحْضَر. The dictionary form had no ending. |
| 845 | 43 | بَخِلَ | bakhila | to be stingy, to hold back | 10 | 92:8 | was "to be stingy, to hold back what one should give". Shorter. |
| 847 | 43 | مُقِيمَ | muqīma | lasting; one who keeps up (prayer) | 10 | 15:76 | was "someone who stays, who settles in a place". Both senses occur (15:76, 14:40). |
| 851 | 43 | حَاقَ | ḥāqa | to surround, to close in on | 10 | 16:34 | was "to surround, to close in on someone and trap them". Shorter. |
| 853 | 43 | نُصَرِّفُ | nuṣarrifu | to explain in many ways (We explain) | 10 | 6:105 | was "to vary, to explain in many different ways". Matches the form shown. |
| 854 | 43 | شَفِيعٌ | shafīʿun | one who speaks up for others | 10 | 40:18 | was "someone who speaks up for another to help them". Shorter. |
| 855 | 43 | ٱلصُّورِ | aṣ-ṣūri | the trumpet (of the Last Day) | 10 | 50:20 | was "the trumpet or horn that will be blown". Shorter. |
| 856 | 43 | فَطَرَ | faṭara | to create, to bring into being | 10 | 6:79 | was "to create, to bring into being for the first time". Shorter. |
| 861 | 44 | مَدْيَنَ | madyana | Madyan, the people of Shuayb | 10 | 22:44 | was "Midian, a land and its people (Shuaib's people)". Shorter. |
| 864 | 44 | ٱلْأَعْرَابُ | al-aʿrābu | desert Arabs | 10 | 9:97 | was "desert Arabs, people who live in the desert"; was *al-ʾaʿrābu*. Stray hamza sign. |
| 866 | 44 | رَوَٰسِىَ | rawāsiya | firm mountains | 10 | 77:27 | was "mountains that stand firm and hold the earth steady". Shorter. |
| 867 | 44 | شَكُورٌ | shakūrun | very thankful, most appreciative | 10 | 35:30 | was "very thankful, always grateful". Used of people and of God. |
| 869 | 44 | بِوَٰلِدَيْهِ | bi-wālidayhi | parents (to his parents) | 10 | 19:14 | was "both parents, mother and father"; was وَٰلِدَي. The dictionary form is cut off; this is its most common form. |
| 874 | 44 | مُحِيطٌ | muḥīṭun | surrounding everything | 9 | 85:20 | was "the one who surrounds and covers everything". Shorter. |
| 875 | 44 | يَسْتَحْىِۦٓ | yastaḥyī | to let live; to be shy | 9 | 2:26 | was "to be shy, to feel shame and hold back"; was *yastaḥyi*. "To let live" is 6 of its 9 uses. |
| 876 | 44 | خَلِيفَةً | khalīfatan | successor, one who comes after | 9 | 2:30 | was "successor, someone who takes the place of another". Shorter. |
| 879 | 44 | ٱلرِّجْزُ | ar-rijzu | punishment; filth | 9 | 7:135 | was "punishment, a plague, something filthy". 74:5 means "filth". |
| 880 | 44 | مَوْعِظَةٌ | mawʿiẓatun | advice, a warning lesson | 9 | 10:57 | was "a warning or lesson that touches the heart". Shorter. |
| 884 | 45 | نُفَرِّقُ | nufarriqu | to separate, to make a difference | 9 | 2:285 | was "to divide, to split apart, to make a difference between". Shorter. |
| 885 | 45 | ٱلْيَهُودُ | al-yahūdu | the Jews | 9 | 5:51 | was "Jewish people, the Jews"; was يَهُودِيّ. The plural is 8 of its 9 uses. |
| 891 | 45 | سَبَب | sabab | a way, a means; a rope | 9 | 18:85 | was "a way, a means, a cause that leads somewhere". 22:15 means "a rope". |
| 892 | 45 | رَقَبَةٍ | raqabatin | neck; a slave (to be freed) | 9 | 90:13 | was "neck; also a person held as a slave who can be freed". Shorter. |
| 899 | 45 | مَتَىٰ | matā | when? | 9 | 10:48 | was "when? asks at what time something will happen". Shorter. |
| 908 | 46 | مَـَٔابٍ | maʾābin | a place to return to | 9 | 38:55 | was "a place to return to, the final home"; was *maābin*. Hamza missing. |
| 912 | 46 | عِوَجَ | ʿiwaja | crookedness | 9 | 39:28 | was "crookedness, a bend where there should be straight". Shorter. |
| 915 | 46 | أَمْلَىٰ | amlā | to give more time | 9 | 7:183 | was "to give more time, to let someone carry on for a while". Shorter. |
| 916 | 46 | ٱلْغُرُورِ | al-ghurūri | deception, false hope | 9 | 67:20 | was "false hope, being fooled by something empty". Shorter. |
| 918 | 46 | يَجْتَنِبُونَ | yajtanibūna | to stay away from, to avoid (they avoid) | 9 | 42:37 | was "to stay away from, to avoid"; was اجْتَنَبُ. Only occurs with an ending. |
| 919 | 46 | جُلُودُ | julūdu | skins | 9 | 16:80 | was "skins, the outer covering of the body or animals". Shorter. |
| 921 | 47 | نَخُوضُ | nakhūḍu | to plunge into (idle talk) | 9 | 74:45 | was "to get into, to plunge in, often into idle talk". Shorter. |
| 922 | 47 | بِعِبَادَةِ | bi-ʿibādati | worship (in the worship of) | 9 | 18:110 | was "worship, serving God with devotion"; was عِبَادَت. The dictionary form is cut off. |
| 924 | 47 | أَسَٰطِيرُ | asāṭīru | old tales, made-up stories | 9 | 68:15 | was "made-up old stories, tales of earlier peoples". Shorter. |
| 925 | 47 | مَبْعُوثُون | mabʿūthūna | those raised from the dead | 9 | 83:4 | was "people who are raised up to life again"; was *mabʿūthūn*. Ending missing from the transliteration. |
| 926 | 47 | يَلْعَبُونَ | yalʿabūna | to play (they play) | 9 | 44:9 | was "to play, to mess about without a serious purpose"; was يَلْعَبْ. Nearly always this form. |
| 927 | 47 | ءَاتِيَةٌ | ātiyatun | coming, on its way | 9 | 20:15 | was "coming, arriving, on its way"; was آتِي. Quran spelling. |
| 929 | 47 | تَبَارَكَ | tabāraka | blessed is He! | 9 | 25:1 | was "to be blessed and lifted high above everything". Only used of God. |
| 930 | 47 | صَٰلِحٌ | ṣāliḥun | Salih, the prophet sent to Thamud | 9 | 26:142 | was "Salih, a prophet sent to the people of Thamud". Shorter. |
| 935 | 47 | وَلَدَ | walada | to give birth, to have a child | 9 | 90:3 | was "to give birth, to bring a child into the world". Shorter. |
| 937 | 47 | ٱلْمُخْلَصِينَ | al-mukhlaṣīna | those Allah has chosen and made pure | 9 | 15:40 | was "sincere and chosen, made pure for God"; was مُخْلَص. The dictionary form had no ending. |
| 940 | 47 | ظَلَّ | ẓalla | to stay, to remain, to become | 9 | 16:58 | was "to stay, to keep on being a certain way". 16:58 means "became". |
| 941 | 48 | ٱلْأَعْلَىٰ | al-aʿlā | the highest, the Most High | 9 | 53:7 | was "the highest"; was *al-ʾaʿlā*. Also a name of God (87:1). |
| 949 | 48 | ٱلصَّٰعِقَةُ | aṣ-ṣāʿiqatu | a thunderbolt | 8 | 51:44 | was "a thunderbolt, a sudden strike from the sky"; was صَاعِقَة. Quran spelling. |
| 952 | 48 | ٱلْبِرُّ | al-birru | righteousness, real goodness | 8 | 3:92 | Quran.com: "righteousness" in all 8 places. Before that: was "goodness, real kindness and good character". Shorter. |
| 954 | 48 | خَطِيٓـَٔةً | khaṭīʾatan | a sin, a mistake | 8 | 4:112 | was "a sin, a wrong act, a mistake"; was *khaṭīatan*. Hamza missing. |
| 955 | 48 | ٱلْـَٰٔنَ | al-āna | now | 8 | 2:71 | was "now, at this moment"; was *alāna*. Stray letter. |
| 960 | 48 | هَوَىٰ | hawā | to fall down; to desire | 8 | 53:1 | was "to fall down; also to follow one's own wants". Two senses: 53:1 and 53:23. |
| 962 | 49 | قَانِت | qānit | one who obeys Allah humbly | 8 | 3:17 | was "someone who obeys God humbly and sincerely". Shorter. |
| 964 | 49 | عَقِب | ʿaqib | heel; those who come after | 8 | 43:28 | was "heel, the back of the foot; also what is left behind". 43:28 means "his descendants". |
| 965 | 49 | ٱلْوَصِيَّةُ | al-waṣiyyatu | a will (left for after death) | 8 | 2:180 | was "a will, instructions left for after one's death". Shorter. |
| 967 | 49 | ٱلْأَبْيَضُ | al-abyaḍu | white | 8 | 2:187 | was "white, or very bright"; was *al-ʾabyaḍu*. Stray hamza sign. |
| 973 | 49 | ٱلطَّٰغُوتُ | aṭ-ṭāghūtu | false gods, a tyrant | 8 | 39:17 | was "a false god, a tyrant, anyone worshipped besides God". Shorter. |
| 977 | 49 | ٱلْإِسْلَٰمُ | al-islāmu | Islam, giving oneself to Allah | 8 | 3:85 | was "Islam, giving oneself in peace to God"; was *al-ʾislāmu*. Stray hamza sign. |
| 979 | 49 | يَخْتَصِمُونَ | yakhtaṣimūna | to argue with each other (they argue) | 8 | 26:96 | was "to argue with each other, to quarrel"; was اخْتَصَمُ. Only occurs with an ending. |
| 980 | 49 | ٱلْمُقَرَّبُونَ | al-muqarrabūna | those brought close to Allah | 8 | 56:11 | was "people brought close to God". Shorter. |
| 984 | 50 | هَمَّ | hamma | to plan, to be about to do | 8 | 5:11 | was "to plan to do something, to make up one's mind". Shorter. |
| 986 | 50 | نُزُل | nuzul | a welcome ready for guests | 8 | 56:93 | was "a welcome gift, a place and food ready for guests". Shorter. |
| 987 | 50 | كَبُرَ | kabura | to be great, to be hard to bear | 8 | 61:3 | was "to be great, to feel heavy and hard to bear". Shorter. |
| 997 | 50 | خَزَآئِنُ | khazāʾinu | storehouses, treasures | 8 | 38:9 | was "storehouses, places where treasure is kept". Shorter. |
| 999 | 50 | أَشُدّ | ashudd | full strength, being fully grown | 8 | 12:22 | was "full strength, the time of life when a person is fully grown". Shorter. |

## 3. Kept as they were (516)

| # | Set | Arabic | Say it | Meaning on the card | Times | Example | Note |
|---|---|---|---|---|---|---|---|
| 201 | 11 | بَيِّنَةٌ | bayyinatun | clear proof, plain evidence | 71 | 29:35 |  |
| 202 | 11 | قَلِيلٌ | qalīlun | little, few, small in amount | 70 | 16:117 |  |
| 204 | 11 | كَثِيرٌ | kathīrun | many, a lot | 63 | 42:34 |  |
| 205 | 11 | أَىُّ | ayyu | which, what | 59 | 80:18 |  |
| 206 | 11 | نَذِيرٌ | nadhīrun | warner | 58 | 35:23 |  |
| 208 | 11 | يَجْرِى | yajrī | to flow, to run | 57 | 39:5 |  |
| 209 | 11 | قَرْيَةٌ | qaryatun | town, village, a settled place | 57 | 21:95 |  |
| 210 | 11 | عَيْنٌ | ʿaynun | eye, also a spring of water | 57 | 88:12 |  |
| 212 | 11 | ٱلنَّهَارِ | an-nahāri | day, daytime | 57 | 78:11 |  |
| 213 | 11 | شَهِيدٌ | shahīdun | witness | 56 | 85:9 |  |
| 214 | 11 | مَسَّ | massa | to touch, to reach someone | 56 | 7:95 |  |
| 215 | 11 | وَلَدٌ | waladun | child, children, son | 56 | 43:81 |  |
| 216 | 11 | شَدِيدُ | shadīdu | strong, hard, severe | 56 | 53:5 |  |
| 217 | 11 | رِزْقٌ | rizqun | provision, what Allah gives to live on | 55 | 37:41 |  |
| 219 | 11 | أَمَّا | ammā | as for | 55 | 80:5 |  |
| 221 | 12 | نَهَر | nahar | river, stream | 54 | 54:54 |  |
| 222 | 12 | قَٰتَلَ | qātala | to fight, to wage war | 54 | 3:146 |  |
| 223 | 12 | جَمِيعٌ | jamīʿun | all, together, as a whole | 53 | 11:55 |  |
| 224 | 12 | خَرَجَ | kharaja | to go out, to come out | 53 | 55:22 |  |
| 225 | 12 | ضَلَّ | ḍalla | to go astray, to lose the way | 53 | 37:71 |  |
| 226 | 12 | بَعَثَ | baʿatha | to raise up, to send out | 52 | 25:41 |  |
| 227 | 12 | خَلْقُ | khalqu | creation, what Allah has made | 52 | 36:68 |  |
| 228 | 12 | أَجَلٌ | ajalun | appointed time, set term, deadline | 52 | 7:34 |  |
| 230 | 12 | تَحْتِ | taḥti | under, below, beneath | 51 | 20:6 |  |
| 231 | 12 | أَحْيَا | aḥyā | to give life, to bring back to life | 51 | 5:32 |  |
| 232 | 12 | بَصِيرٌ | baṣīrun | seeing everything, fully aware | 51 | 3:163 |  |
| 233 | 12 | أَهْلَكَ | ahlaka | to destroy, to wipe out | 51 | 53:50 |  |
| 234 | 12 | تَذَكَّرَ | tadhakkara | to take heed, to think and learn a lesson | 51 | 35:37 |  |
| 235 | 12 | ٱفْتَرَىٰ | iftarā | to make up lies, to invent something false | 51 | 3:94 |  |
| 236 | 12 | ٱلْمَوْتُ | al-mawtu | death, dying | 50 | 29:57 |  |
| 237 | 12 | عَدُوٌّ | ʿaduwwun | enemy, someone who is against you | 50 | 26:77 |  |
| 238 | 12 | نِعْمَةٌ | niʿmatun | blessing, a good thing Allah gives | 50 | 37:57 |  |
| 239 | 12 | سُوٓءُ | sūʾu | evil, harm, something bad | 50 | 27:5 |  |
| 241 | 13 | غَيْبُ | ghaybu | the unseen | 49 | 13:9 |  |
| 242 | 13 | زَادَ | zāda | to increase, to add more | 49 | 74:15 |  |
| 244 | 13 | كَتَبَ | kataba | to write, also to decree or make a duty | 49 | 58:21 |  |
| 245 | 13 | أَعْلَمُ | aʿlamu | knows best, more knowing | 49 | 84:23 |  |
| 246 | 13 | وَعْدُ | waʿdu | promise, a pledge to do something | 49 | 10:48 |  |
| 247 | 13 | ٱلْبَصَرُ | al-baṣaru | sight, the ability to see | 48 | 75:7 |  |
| 248 | 13 | دَارُ | dāru | home, the place where one lives or ends up | 48 | 38:46 |  |
| 249 | 13 | مُلْكُ | mulku | kingdom, rule | 48 | 24:42 |  |
| 251 | 13 | ظَنَّ | ẓanna | to think, to suppose | 47 | 84:14 |  |
| 252 | 13 | ٱلسَّمِيعُ | as-samīʿu | the All-Hearing, the One who hears everything | 47 | 26:220 |  |
| 253 | 13 | شَكَرَ | shakara | to be thankful, to give thanks | 46 | 54:35 |  |
| 254 | 13 | نَبَّأَ | nabbaʾa | to tell, to give news | 46 | 15:51 |  |
| 256 | 13 | صِرَٰطٌ | ṣirāṭun | path, way, road | 45 | 1:6 |  |
| 257 | 13 | قَدِيرٌ | qadīrun | All-Powerful, able to do everything | 45 | 11:4 |  |
| 259 | 13 | حَكَمَ | ḥakama | to judge, to rule | 45 | 40:48 |  |
| 262 | 14 | خَبِيرٌ | khabīrun | fully aware, knowing everything inside out | 45 | 6:18 |  |
| 263 | 14 | أَنذَرَ | andhara | to warn, to give warning of danger | 44 | 36:6 |  |
| 266 | 14 | حَسِبَ | ḥasiba | to think, to count or suppose | 44 | 29:4 |  |
| 267 | 14 | صَدْر | ṣadr | chest, the inner place of feelings | 44 | 94:1 |  |
| 268 | 14 | نَادَىٰ | nādā | to call out to someone | 44 | 19:3 |  |
| 269 | 14 | يَمْلِكُ | yamliku | to own, to have power over | 44 | 20:89 |  |
| 271 | 14 | ٱلنُّورُ | an-nūru | light | 43 | 35:20 |  |
| 274 | 14 | نُوحٌ | nūḥun | Nuh, Noah | 43 | 26:105 |  |
| 276 | 14 | جَزَآءُ | jazāʾu | reward or punishment | 42 | 78:26 |  |
| 278 | 14 | يُدْخِلُ | yudkhilu | to make someone enter, to let in | 42 | 70:38 |  |
| 279 | 14 | سَوْفَ | sawfa | will, soon | 42 | 102:3 | Quran.com word by word: "soon". |
| 280 | 14 | سَلَٰمٌ | salāmun | peace, safety, greeting of peace | 42 | 37:109 |  |
| 281 | 15 | فَوْقَ | fawqa | above, over, on top | 41 | 6:18 |  |
| 282 | 15 | عَلَّمَ | ʿallama | to teach, to show someone how | 41 | 55:2 |  |
| 283 | 15 | سُبْحَٰنَ | subḥāna | glory be | 41 | 37:159 |  |
| 284 | 15 | ٱلْبَحْرُ | al-baḥru | sea, ocean | 41 | 42:32 |  |
| 285 | 15 | حَمَلَ | ḥamala | to carry, to bear a load | 41 | 20:111 |  |
| 288 | 15 | ٱسْتَكْبَرَ | istakbara | to be proud, to look down on others | 40 | 38:74 |  |
| 289 | 15 | ٱهْتَدَىٰ | ihtadā | to be guided, to find the right way | 40 | 20:82 |  |
| 291 | 15 | وَيْلٌ | waylun | woe, ruin | 40 | 83:1 |  |
| 293 | 15 | خَشِىَ | khashiya | to fear, to be in awe of | 40 | 50:33 |  |
| 294 | 15 | بَلَغَ | balagha | to reach, to arrive at | 40 | 12:22 |  |
| 295 | 15 | اسْتَغْفَرَ | istaghfara | to ask forgiveness, to seek pardon | 40 | 12:97 |  |
| 296 | 15 | كَبِيرٌ | kabīrun | big, great, large, serious | 40 | 13:9 |  |
| 297 | 15 | يَتَوَكَّلُ | yatawakkalu | to trust, to rely on Allah | 40 | 8:49 |  |
| 298 | 15 | شَرِيكٌ | sharīkun | partner, someone who shares with you | 40 | 6:163 |  |
| 299 | 15 | ٱسْمُ | ismu | name | 39 | 87:1 |  |
| 301 | 16 | إِذْن | idhn | permission, leave to do something | 39 | 33:46 |  |
| 303 | 16 | مَاتَ | māta | to die | 39 | 9:84 |  |
| 304 | 16 | حَرَّمَ | ḥarrama | to forbid, to make something not allowed | 39 | 3:50 |  |
| 305 | 16 | جَبَلٍ | jabalin | mountain | 39 | 59:21 |  |
| 306 | 16 | يُبَشِّرُ | yubashshiru | to give good news | 38 | 42:23 |  |
| 307 | 16 | مَيِّتٌ | mayyitun | dead, no longer alive | 38 | 39:30 |  |
| 308 | 16 | مُحْسِنٌ | muḥsinun | doer of good, someone who does things well | 38 | 37:113 |  |
| 309 | 16 | رَضِىَ | raḍiya | to be pleased, to be happy with | 38 | 48:18 |  |
| 310 | 16 | مَعْرُوفٍ | maʿrūfin | kindness, what is known to be right and good | 38 | 2:263 |  |
| 311 | 16 | ٱلْحِسَابُ | al-ḥisābu | counting, account | 38 | 38:53 |  |
| 312 | 16 | ٱلضَّلَٰلُ | aḍ-ḍalālu | going the wrong way, error | 38 | 36:24 |  |
| 313 | 16 | مُسْتَقِيمٌ | mustaqīmun | straight, going the right way | 37 | 1:6 |  |
| 316 | 16 | نَجَّىٰ | najjā | to save, to rescue someone from danger | 37 | 26:170 |  |
| 319 | 16 | حَشَرَ | ḥashara | to gather, to bring people together | 37 | 46:6 |  |
| 320 | 16 | ذَنۢبٌ | dhanbun | sin, a wrong act that deserves blame | 37 | 81:9 |  |
| 321 | 17 | بَشَرٌ | basharun | human being, person | 37 | 74:25 |  |
| 323 | 17 | سُلْطَٰنٌ | sulṭānun | authority, power, or clear proof | 37 | 37:156 |  |
| 325 | 17 | أَحْسَنُ | aḥsanu | best, finest, most beautiful | 36 | 37:125 |  |
| 328 | 17 | ذَهَبَ | dhahaba | to go, to leave | 35 | 75:33 |  |
| 331 | 17 | مَتَٰعُ | matāʿu | goods, things to enjoy for a short time | 35 | 16:117 |  |
| 332 | 17 | حِينٌ | ḥīnun | a time, a while; when | 35 | 26:218 | Often simply "when" (26:218). |
| 333 | 17 | نَسِىَ | nasiya | to forget, to not remember | 35 | 39:8 |  |
| 335 | 17 | يُبَيِّنُ | yubayyinu | to make clear, to explain | 35 | 2:242 |  |
| 336 | 17 | إِثْمٌ | ithmun | sin, a wrong act | 35 | 42:37 |  |
| 337 | 17 | ٱلنَّصِيرُ | an-naṣīru | helper, someone who gives support | 35 | 8:40 |  |
| 338 | 17 | ٱخْتَلَفَ | ikhtalafa | to differ, to disagree | 35 | 3:19 |  |
| 340 | 17 | أُمُّ | ummu | mother, also the source or base of something | 35 | 43:4 |  |
| 341 | 18 | مَرْيَمَ | maryama | Maryam, Mary | 34 | 4:156 |  |
| 342 | 18 | فِتْنَةٌ | fitnatun | trial, a test, also trouble or persecution | 34 | 37:63 |  |
| 343 | 18 | ٱبْتَغَىٰ | ibtaghā | to seek, to look for and aim at | 34 | 23:7 |  |
| 344 | 18 | ءَالَآءِ | ālāʾi | blessings, favors, gifts from Allah | 34 | 53:55 |  |
| 345 | 18 | قَامَ | qāma | to stand, to rise up | 33 | 72:19 |  |
| 346 | 18 | فَرِيقٌ | farīqun | group, party, one side of people | 33 | 2:100 |  |
| 348 | 18 | ٱلشَّمْسُ | ash-shamsu | sun | 33 | 55:5 |  |
| 349 | 18 | ٱلنَّعَمِ | an-naʿami | livestock | 33 | 5:95 |  |
| 350 | 18 | ٱلْكَذِبَ | al-kadhiba | lie, saying something untrue | 33 | 10:69 |  |
| 351 | 18 | كَلَّا | kallā | no, never | 33 | 74:32 |  |
| 352 | 18 | ٱلْخَٰسِرِينَ | al-khāsirīna | losers, people who lose out | 32 | 5:30 |  |
| 353 | 18 | ٱلزَّكَوٰةَ | az-zakāta | zakat | 32 | 2:43 |  |
| 354 | 18 | كَفَىٰ | kafā | to be enough, to be sufficient | 32 | 17:14 |  |
| 355 | 18 | كَٰذِبٌ | kādhibun | a liar, someone who says false things | 32 | 11:93 |  |
| 358 | 18 | أَعْرَضَ | aʿraḍa | to turn away, to ignore | 32 | 20:100 |  |
| 360 | 18 | أَشَدُّ | ashaddu | stronger, harder, more severe | 31 | 79:27 |  |
| 361 | 19 | نَفَعَ | nafaʿa | to help, to be useful to someone | 31 | 26:73 |  |
| 362 | 19 | إِذًا | idhan | then, in that case | 31 | 53:22 |  |
| 364 | 19 | وَٰحِدٌ | wāḥidun | one, a single one | 30 | 2:163 |  |
| 365 | 19 | قُوَّةً | quwwatan | strength, power | 30 | 81:20 |  |
| 368 | 19 | شَرٌّ | sharrun | evil, harm, something bad | 30 | 70:20 |  |
| 369 | 19 | ٱلْمَلَأُ | al-malaʾu | the chiefs, the leading people of a group | 30 | 7:60 |  |
| 370 | 19 | لَبِثَ | labitha | to stay, to remain for a time | 30 | 11:69 |  |
| 371 | 19 | ٱلْحُكْمُ | al-ḥukmu | a ruling, a decision, power to judge | 30 | 27:78 |  |
| 372 | 19 | سَآءَ | sāʾa | to be bad, to be terrible | 30 | 7:177 |  |
| 373 | 19 | كَرِيمٌ | karīmun | generous, noble, honored | 30 | 26:58 |  |
| 374 | 19 | أَبْصَرَ | abṣara | to see, to notice | 29 | 6:104 |  |
| 375 | 19 | عَهْدٌ | ʿahdun | a promise, an agreement you must keep | 29 | 7:102 |  |
| 376 | 19 | ٱلرِّيحُ | ar-rīḥu | wind, a breeze or strong wind | 29 | 51:41 |  |
| 377 | 19 | جُندٌ | jundun | soldiers, an army | 29 | 38:11 |  |
| 378 | 19 | عَرْشٌ | ʿarshun | a throne, a royal seat | 29 | 85:15 |  |
| 379 | 19 | رَجُلٌ | rajulun | man, a male person | 29 | 23:25 |  |
| 380 | 19 | نَبَأُ | nabaʾu | news, an important report | 29 | 78:2 |  |
| 381 | 20 | أَبَدًا | abadan | forever, never ending | 28 | 18:3 |  |
| 386 | 20 | أَصْلَحَ | aṣlaḥa | to put right, to fix and make things good | 28 | 47:5 |  |
| 387 | 20 | مَغْفِرَةٍ | maghfiratin | forgiveness, Allah wiping away your sins | 28 | 22:50 |  |
| 388 | 20 | اسْتَجَابَ | istajāba | to answer a call, to say yes to it | 28 | 21:88 |  |
| 389 | 20 | حَسَنَةٌ | ḥasanatun | a good deed, something good | 28 | 16:122 |  |
| 390 | 20 | أَنَّىٰ | annā | how, from where | 28 | 44:13 |  |
| 391 | 20 | رِجَالٌ | rijālun | men, a group of men | 28 | 7:81 |  |
| 393 | 20 | كَلِمَةٌ | kalimatun | a word, something said | 28 | 43:28 |  |
| 396 | 20 | حَدِيثُ | ḥadīthu | a talk, a story, a report | 28 | 20:9 |  |
| 398 | 20 | كَافِرٌ | kāfirun | someone who rejects the faith, a disbeliever | 27 | 64:2 |  |
| 399 | 20 | عَفَا | ʿafā | to forgive, to let go of a wrong | 27 | 9:43 |  |
| 400 | 20 | ٱلْبَابَ | al-bāba | a door, a gate | 27 | 15:44 |  |
| 402 | 21 | غَٰفِل | ghāfil | not paying attention, careless, unaware | 27 | 36:6 |  |
| 403 | 21 | قَدَّمَ | qaddama | to send ahead, to put forward | 27 | 75:13 |  |
| 405 | 21 | أَفْلَحَ | aflaḥa | to succeed, to do well and be saved | 27 | 23:1 |  |
| 407 | 21 | مَكَانٍ | makānin | a place, a position | 27 | 50:41 |  |
| 408 | 21 | ٱلْمُنَٰفِقُونَ | al-munāfiqūna | hypocrites, people who pretend to believe | 27 | 33:12 |  |
| 409 | 21 | ٱلْقَمَرُ | al-qamaru | the moon | 27 | 75:8 |  |
| 410 | 21 | يُوسُفُ | yūsufu | Joseph, the prophet Yusuf | 27 | 12:7 |  |
| 411 | 21 | لُوطٌ | lūṭun | Lot, the prophet Lut | 27 | 22:43 |  |
| 413 | 21 | خَوْفٌ | khawfun | fear, being afraid | 26 | 106:4 |  |
| 414 | 21 | ٱلْبَٰطِلُ | al-bāṭilu | falsehood, what is false and has no truth | 26 | 8:8 |  |
| 415 | 21 | ءَالُ | ālu | the family or people of someone | 26 | 15:61 |  |
| 416 | 21 | ٱلْجَحِيمُ | al-jaḥīmu | a blazing fire, one of the names of hell | 26 | 56:94 |  |
| 417 | 21 | أَجْمَعِينَ | ajmaʿīna | all of them, all together | 26 | 15:92 |  |
| 418 | 21 | قَرِيبٌ | qarībun | near, close, soon | 26 | 50:41 |  |
| 420 | 21 | ٱمْرَأَتُ | imraʾatu | a woman, a wife | 26 | 3:35 |  |
| 421 | 22 | كَيْدُ | kaydu | a secret plan to trick someone | 26 | 77:39 |  |
| 423 | 22 | يَشْعُرُ | yashʿuru | to sense, to notice, to be aware | 25 | 26:202 |  |
| 425 | 22 | مِيثَٰقَ | mīthāqa | a strong promise, a solemn agreement | 25 | 13:20 |  |
| 427 | 22 | عِيسَى | ʿīsā | Jesus, the prophet Isa | 25 | 19:34 |  |
| 428 | 22 | جُنَاحٌ | junāḥun | blame, sin, fault | 25 | 24:29 |  |
| 429 | 22 | ٱلْبَعِيدُ | al-baʿīdu | far away, distant | 25 | 50:31 |  |
| 432 | 22 | لِسَانٌ | lisānun | the tongue, a language | 25 | 26:195 |  |
| 433 | 22 | بَغَىٰ | baghā | to do wrong to others, or to seek something | 25 | 22:60 |  |
| 434 | 22 | يُجَٰدِلُ | yujādilu | to argue, to dispute | 25 | 22:3 |  |
| 437 | 22 | طَعَامُ | ṭaʿāmu | food, a meal, something to eat | 24 | 44:44 |  |
| 438 | 22 | وَرَآءَ | warāʾa | behind, beyond, after | 24 | 84:10 |  |
| 439 | 22 | ٱلْحَىُّ | al-ḥayyu | alive, living | 24 | 3:2 |  |
| 440 | 22 | أُنثَىٰ | unthā | a female, a girl or woman | 24 | 53:21 |  |
| 441 | 23 | أَكْبَرُ | akbaru | greater, greatest, biggest | 24 | 88:24 |  |
| 442 | 23 | تَوَفَّىٰ | tawaffā | to take fully, to take a soul at death | 24 | 47:27 |  |
| 443 | 23 | ٱلْغَنِىُّ | al-ghaniyyu | rich, not needing anyone's help | 24 | 31:26 |  |
| 444 | 23 | طَآئِفَةٌ | ṭāʾifatun | a group, a party of people | 24 | 3:69 |  |
| 446 | 23 | لِقَآءَ | liqāʾa | a meeting, meeting someone face to face | 24 | 29:5 |  |
| 448 | 23 | ٱلظُّلُمَٰتُ | aẓ-ẓulumātu | darkness, many layers of dark | 23 | 35:20 |  |
| 449 | 23 | سَبْعٌ | sabʿun | seven | 23 | 23:86 |  |
| 451 | 23 | أَنْجَىٰ | anjā | to save someone, to rescue them from harm | 23 | 26:65 |  |
| 453 | 23 | بَدَّلَ | baddala | to change, to swap one thing for another | 23 | 27:11 |  |
| 457 | 23 | كَأَنَّ | kaʾanna | as if, as though | 23 | 31:7 |  |
| 459 | 23 | ٱلْفُلْكُ | al-fulku | a ship, a boat | 23 | 23:22 |  |
| 460 | 23 | أَذِنَ | adhina | to allow, to give permission | 23 | 22:39 |  |
| 462 | 24 | قَرْنٍ | qarnin | a generation, people of one age | 23 | 19:74 |  |
| 464 | 24 | ٱلسَّمْعَ | as-samʿa | hearing, the ability to hear | 22 | 26:212 |  |
| 465 | 24 | رَفَعَ | rafaʿa | to raise, to lift up | 22 | 79:28 |  |
| 468 | 24 | سَيِّئَةٌ | sayyiʾatun | a bad deed, a wrong act | 22 | 23:96 |  |
| 469 | 24 | أَسْلَمَ | aslama | to give yourself over to Allah, to submit | 22 | 2:131 |  |
| 470 | 24 | دُعَآءُ | duʿāʾu | a prayer asking Allah for something, a call | 22 | 14:40 |  |
| 471 | 24 | نَصْرُ | naṣru | victory, help from Allah | 22 | 110:1 |  |
| 473 | 24 | وَهَبَ | wahaba | to give as a gift, to grant freely | 22 | 14:39 |  |
| 474 | 24 | جَمَعَ | jamaʿa | to gather, to bring together | 22 | 104:2 |  |
| 475 | 24 | مَكَرَ | makara | to plot, to make a secret plan | 22 | 13:42 |  |
| 476 | 24 | ٱلْمَأْوَىٰ | al-maʾwā | a place to stay, a shelter | 22 | 53:15 |  |
| 477 | 24 | ٱلْمُؤْمِنَٰتُ | al-muʾminātu | women who believe | 22 | 24:23 |  |
| 478 | 24 | أَذَاقَ | adhāqa | to make someone taste or feel something | 22 | 32:21 |  |
| 479 | 24 | ٱلْجِنُّ | al-jinnu | the jinn, beings made of fire we can't see | 22 | 51:56 |  |
| 480 | 24 | سَٰحِرٌ | sāḥirun | a magician, someone who does magic | 22 | 7:112 |  |
| 482 | 25 | ٱلْمُفْسِدَ | al-mufsida | someone who spreads corruption and trouble | 21 | 2:220 |  |
| 483 | 25 | يَسْتَهْزِئُ | yastahziʾu | to make fun of, to mock | 21 | 2:15 |  |
| 484 | 25 | ٱشْتَرَىٰ | ishtarā | to buy, to trade one thing for another | 21 | 9:111 |  |
| 488 | 25 | أَمَاتَ | amāta | to make someone die, to bring death | 21 | 53:44 |  |
| 489 | 25 | كَتَمَ | katama | to hide, to keep something secret | 21 | 2:140 |  |
| 491 | 25 | ٱلرُّوحُ | ar-rūḥu | spirit, the life-giving breath from Allah | 21 | 26:193 |  |
| 492 | 25 | شَهْرٌ | shahrun | a month | 21 | 97:3 |  |
| 494 | 25 | نَصِيبٌ | naṣībun | a share, a part that belongs to you | 21 | 2:202 |  |
| 495 | 25 | كَمْ | kam | how many, how much | 21 | 44:25 |  |
| 496 | 25 | حَسَنٍ | ḥasanin | good, nice, fine | 21 | 3:37 |  |
| 498 | 25 | وَضَعَ | waḍaʿa | to put, to place something down | 21 | 3:96 |  |
| 501 | 26 | ظَنُّ | ẓannu | a guess, thinking without proof | 21 | 38:27 |  |
| 503 | 26 | أَعَدَّ | aʿadda | to prepare, to get something ready | 20 | 58:15 |  |
| 504 | 26 | عَرَفَ | ʿarafa | to know, to recognize someone or something | 20 | 83:24 |  |
| 507 | 26 | ٱلْحِكْمَةَ | al-ḥikmata | wisdom, good sense in what you know and do | 20 | 54:5 |  |
| 508 | 26 | صَابِر | ṣābir | someone who stays patient through hard times | 20 | 3:17 |  |
| 510 | 26 | أَحَلَّ | aḥalla | to make something allowed, to permit it | 20 | 66:1 |  |
| 512 | 26 | ٱلْعِقَابِ | al-ʿiqābi | punishment, what someone gets for wrong | 20 | 38:14 |  |
| 513 | 26 | هَٰرُونُ | hārūnu | Aaron, the prophet Harun and brother of Moses | 20 | 20:30 |  |
| 516 | 26 | قَصَّ | qaṣṣa | to tell a story, to relate what happened | 20 | 7:7 |  |
| 518 | 26 | حِزْبُ | ḥizbu | party, group, side that stands together | 20 | 23:53 |  |
| 519 | 26 | أَنشَأَ | anshaʾa | to create, to bring into being | 20 | 23:78 |  |
| 522 | 27 | سَبَقَ | sabaqa | to go before, to get ahead of someone | 20 | 8:68 |  |
| 523 | 27 | شَجَرَةُ | shajaratu | a tree | 19 | 37:146 |  |
| 524 | 27 | مُصَدِّقٌ | muṣaddiqun | one who confirms that something is true | 19 | 46:12 |  |
| 525 | 27 | مُعْرِضُونَ | muʿriḍūna | people who turn away and ignore | 19 | 38:68 |  |
| 526 | 27 | يَضُرَّ | yaḍurra | to harm, to hurt someone | 19 | 3:144 |  |
| 527 | 27 | أَقْرَبُ | aqrabu | nearer, closer | 19 | 56:85 |  |
| 528 | 27 | مَرَّةٍ | marratin | a time, one occasion | 19 | 20:37 |  |
| 529 | 27 | ٱلطَّيْرُ | aṭ-ṭayru | a bird, birds | 19 | 56:21 |  |
| 530 | 27 | نَفَخَ | nafakha | to blow, to breathe into | 19 | 69:13 |  |
| 533 | 27 | ٱلضُّرُّ | aḍ-ḍurru | harm, hardship, suffering | 19 | 16:54 |  |
| 536 | 27 | ٱلْمَكْرُ | al-makru | a secret plan to trick someone | 19 | 7:99 |  |
| 537 | 27 | رَيْبَ | rayba | doubt, not being sure | 18 | 2:2 |  |
| 538 | 27 | أُذُنٌ | udhunun | an ear | 18 | 69:12 |  |
| 539 | 27 | أَوْفَىٰ | awfā | to keep your word, to give in full | 18 | 3:76 |  |
| 540 | 27 | أَسَرَّ | asarra | to keep secret, to hide inside | 18 | 13:10 |  |
| 541 | 28 | تَبَيَّنَ | tabayyana | to become clear, to be plain to see | 18 | 8:6 |  |
| 544 | 28 | ٱلرَّأْسُ | ar-raʾsu | a head | 18 | 19:4 |  |
| 545 | 28 | دَرَجَةٌ | darajatun | a step up, a rank or level | 18 | 9:20 |  |
| 546 | 28 | أَمْسَكَ | amsaka | to hold, to keep hold of something | 18 | 38:39 |  |
| 548 | 28 | وَفَّىٰٓ | waffā | to pay in full, to give what is owed | 18 | 53:37 |  |
| 549 | 28 | عَادَ | ʿāda | to return, to go back | 18 | 36:39 |  |
| 552 | 28 | ٱلتَّوْرَىٰةُ | at-tawrātu | the Torah, the book given to Musa | 18 | 3:3 |  |
| 554 | 28 | ٱلذَّكَرُ | adh-dhakaru | a male, a boy or man | 18 | 53:21 |  |
| 556 | 28 | دُبُرٍ | duburin | the back, the rear | 18 | 54:45 |  |
| 557 | 28 | عَٰلِمُ | ʿālimu | one who knows, a knower | 18 | 13:9 |  |
| 559 | 28 | يُعِيدُ | yuʿīdu | to bring back, to do again | 18 | 34:49 |  |
| 562 | 29 | فَضَّلَ | faḍḍala | to prefer, to give someone more than others | 17 | 16:71 |  |
| 564 | 29 | أَحَاطَ | aḥāṭa | to surround, to cover on every side | 17 | 48:21 |  |
| 565 | 29 | وَدَّ | wadda | to wish for, to long for something | 17 | 2:109 |  |
| 566 | 29 | سُلَيْمَٰنُ | sulaymānu | Solomon, the prophet Sulayman | 17 | 38:30 |  |
| 567 | 29 | أَهْوَآءَ | ahwāʾa | wants and whims, what people just feel like | 17 | 45:18 |  |
| 569 | 29 | ٱنقَلَبَ | inqalaba | to turn back, to turn around | 17 | 22:11 |  |
| 570 | 29 | بَطْن | baṭn | the belly, the stomach, the womb | 17 | 56:53 |  |
| 572 | 29 | كَرِهَ | kariha | to dislike, to not want something | 17 | 8:8 |  |
| 573 | 29 | يَتَفَكَّرُ | yatafakkaru | to think deeply, to reflect | 17 | 7:184 |  |
| 574 | 29 | تُرَابٌ | turābun | dust, soil, earth | 17 | 30:20 |  |
| 575 | 29 | ٱلْحَمِيدُ | al-ḥamīdu | worthy of praise | 17 | 22:24 |  |
| 578 | 29 | قَآئِمٌ | qāʾimun | standing, upright, staying firm | 17 | 11:100 |  |
| 579 | 29 | ٱلْفَٰحِشَةُ | al-fāḥishatu | a shameful sin, a very ugly act | 17 | 17:32 |  |
| 580 | 29 | ٱلْبَنَاتُ | al-banātu | daughters, girls | 17 | 37:153 |  |
| 583 | 30 | نَعِيمٌ | naʿīmun | bliss, great joy and comfort | 17 | 37:43 |  |
| 585 | 30 | أَدْرَىٰ | adrā | to make someone know, to let them find out | 17 | 69:3 |  |
| 587 | 30 | ثَمَرَٰتُ | thamarātu | fruits, what the earth and trees produce | 16 | 7:130 |  |
| 589 | 30 | فَتَحَ | fataḥa | to open, or to give victory | 16 | 2:76 |  |
| 590 | 30 | ٱلْقُرْبَىٰ | al-qurbā | close relatives, family ties | 16 | 17:26 |  |
| 592 | 30 | أَيْنَ | ayna | where | 16 | 75:10 |  |
| 596 | 30 | ٱلطَّيِّبُ | aṭ-ṭayyibu | good, clean, wholesome | 16 | 22:24 |  |
| 598 | 30 | انْتَهَىٰ | intahā | to stop, to give up and refrain | 16 | 2:192 |  |
| 599 | 30 | وَقَىٰ | waqā | to protect, to keep safe from harm | 16 | 52:27 |  |
| 600 | 30 | هَاجَرَ | hājara | to leave your home and move for Allah's sake | 16 | 59:9 |  |
| 603 | 31 | مَرْجِع | marjiʿ | a return, the place you go back to | 16 | 37:68 |  |
| 604 | 31 | فَرِحَ | fariḥa | to be glad, to be happy and pleased | 16 | 9:81 |  |
| 605 | 31 | سُنَّةُ | sunnatu | a way or custom that is set and followed | 16 | 15:13 |  |
| 606 | 31 | سَارَ | sāra | to travel, to go on a journey | 16 | 52:10 |  |
| 607 | 31 | مَنَّ | manna | to give a favor, to be kind to someone | 16 | 6:53 |  |
| 609 | 31 | خَسِرَ | khasira | to lose, to be the one who loses out | 16 | 6:140 |  |
| 611 | 31 | ٱسْتَمَعَ | istamaʿa | to listen closely, to pay attention | 16 | 72:1 |  |
| 614 | 31 | قَرَأَ | qaraʾa | to read aloud, to recite | 16 | 96:3 |  |
| 615 | 31 | قَدَّرَ | qaddara | to decide and set the measure of something | 16 | 74:19 |  |
| 618 | 31 | سَكَنَ | sakana | to live in a place, to settle and be calm | 15 | 6:13 |  |
| 619 | 31 | صَبْر | ṣabr | patience, staying steady in hard times | 15 | 70:5 |  |
| 620 | 31 | شَرِبَ | shariba | to drink | 15 | 2:249 |  |
| 623 | 32 | ٱلْبُشْرَىٰ | al-bushrā | good news, happy news | 15 | 25:22 |  |
| 624 | 32 | ظَهْر | ẓahr | the back, the back of a person or thing | 15 | 94:3 |  |
| 626 | 32 | صَدَقَ | ṣadaqa | to tell the truth, to be honest | 15 | 3:95 |  |
| 627 | 32 | مُنذِرٌ | mundhirun | a warner, one who warns people of danger | 15 | 79:45 |  |
| 628 | 32 | حَلِيمٌ | ḥalīmun | gentle and patient, slow to get angry | 15 | 37:101 |  |
| 630 | 32 | ٱلْمَلِكُ | al-maliku | a king, a ruler | 15 | 114:2 |  |
| 633 | 32 | ٱلْقِسْطَ | al-qisṭa | fairness, giving each person what is right | 15 | 21:47 |  |
| 636 | 32 | يُؤْذِى | yuʾdhī | to hurt someone, to cause harm or pain | 15 | 33:53 |  |
| 637 | 32 | يَسِيرٌ | yasīrun | easy, simple, small | 15 | 74:10 |  |
| 638 | 32 | حَرَجٌ | ḥarajun | hardship, a difficulty or burden | 15 | 7:2 |  |
| 639 | 32 | أَخَّرَ | akhkhara | to put off until later, to delay | 15 | 11:104 |  |
| 640 | 32 | شَكٌّ | shakkun | doubt, not being sure | 15 | 44:9 |  |
| 641 | 33 | رِجْل | rijl | a foot or a leg | 15 | 38:42 |  |
| 642 | 33 | يَصْنَعُ | yaṣnaʿu | to make or do something, to craft | 15 | 7:137 |  |
| 647 | 33 | كُلَّمَا | kullamā | every time, whenever | 14 | 22:22 |  |
| 649 | 33 | كَلِمَٰتُ | kalimātu | words, what is said or decreed | 14 | 2:37 |  |
| 650 | 33 | خَاشِع | khāshiʿ | humble, bowing in quiet respect | 14 | 79:9 |  |
| 652 | 33 | غَضَبٌ | ghaḍabun | anger, strong displeasure | 14 | 24:9 |  |
| 654 | 33 | وَالِدٌ | wālidun | a parent, a father or mother | 14 | 31:33 |  |
| 656 | 33 | ٱلْمُهِينِ | al-muhīni | humiliating, bringing disgrace | 14 | 44:30 | Quran.com: "humiliating" in all 14 places. |
| 657 | 33 | أَلْفٌ | alfun | a thousand | 14 | 37:147 |  |
| 658 | 33 | مَقَامٌ | maqāmun | a standing place, a position or rank | 14 | 44:51 |  |
| 660 | 33 | شَاكِرٌ | shākirun | someone who is thankful | 14 | 2:158 |  |
| 661 | 34 | حُدُودُ | ḥudūdu | limits, the lines Allah has set | 14 | 9:97 |  |
| 662 | 34 | ٱبْتِغَآءَ | ibtighāʾa | seeking, trying to gain something | 14 | 92:20 |  |
| 663 | 34 | نَكَحَ | nakaḥa | to marry | 14 | 4:22 |  |
| 664 | 34 | يَحِلُّ | yaḥillu | to be allowed, to be lawful | 14 | 33:52 |  |
| 666 | 34 | صَرَفَ | ṣarafa | to turn away, to steer someone off course | 14 | 9:127 |  |
| 668 | 34 | أُخْتٌ | ukhtun | a sister | 14 | 4:176 |  |
| 670 | 34 | ٱلظِّلُّ | aẓ-ẓillu | shade, a shadow that cools | 14 | 35:21 |  |
| 672 | 34 | أَثَرِ | athari | a trace, a footprint or what is left behind | 14 | 20:96 |  |
| 673 | 34 | صِدْقٍ | ṣidqin | truth, honesty in what you say | 14 | 26:84 |  |
| 674 | 34 | قَادِرٌ | qādirun | able, having the power to do something | 14 | 6:37 |  |
| 675 | 34 | كَشَفَ | kashafa | to lift away, to uncover and remove | 14 | 16:54 |  |
| 678 | 34 | ٱلْمُفْلِحُونَ | al-mufliḥūna | those who succeed, the successful ones | 13 | 23:102 |  |
| 679 | 34 | مَرَضٌ | maraḍun | illness, a sickness of the body or the heart | 13 | 47:29 |  |
| 680 | 34 | مَدَّ | madda | to stretch out, to make longer | 13 | 25:45 |  |
| 681 | 35 | أَبَىٰ | abā | to refuse, to say no and not go along | 13 | 15:31 |  |
| 684 | 35 | حُسْنُ | ḥusnu | goodness, beauty, doing things well | 13 | 3:14 |  |
| 685 | 35 | ثَلَٰثَةٌ | thalāthatun | three | 13 | 56:7 |  |
| 686 | 35 | ٱلْقِتَالُ | al-qitālu | fighting, battle | 13 | 33:25 |  |
| 687 | 35 | نَتَرَبَّصُ | natarabbaṣu | to wait, to hold on and see what happens | 13 | 52:30 |  |
| 689 | 35 | غُلَٰمٌ | ghulāmun | a boy, a young man | 13 | 18:80 |  |
| 690 | 35 | ثَوَابُ | thawābu | reward, what you get back for good deeds | 13 | 3:148 |  |
| 691 | 35 | مَثْوَى | mathwā | a place to stay, a home or lodging | 13 | 16:29 |  |
| 692 | 35 | غَشِيَ | ghashiya | to cover, to wrap over and overwhelm | 13 | 91:4 |  |
| 693 | 35 | ٱلْجَمْعُ | al-jamʿu | a gathering, a group of people together | 13 | 54:45 |  |
| 694 | 35 | غَالِبٌ | ghālibun | winning, the one who wins and rules | 13 | 3:160 |  |
| 698 | 35 | ٱثْنَيْنِ | ithnayni | two, a pair | 13 | 36:14 |  |
| 699 | 35 | أَطْعَمَ | aṭʿama | to feed, to give food to someone | 13 | 26:79 |  |
| 701 | 36 | بَغْتَةً | baghtatan | suddenly, without any warning | 13 | 26:202 |  |
| 702 | 36 | ٱلنَّجْمُ | an-najmu | a star | 13 | 86:3 |  |
| 703 | 36 | يَصِفُ | yaṣifu | to describe, to say what something is like | 13 | 37:159 |  |
| 704 | 36 | أَسْمَعَ | asmaʿa | to make someone hear, to let someone listen | 13 | 19:38 |  |
| 705 | 36 | حَٰفِظ | ḥāfiẓ | a guardian, someone who keeps and protects | 13 | 82:10 |  |
| 706 | 36 | ٱلصَّيْحَةُ | aṣ-ṣayḥatu | a loud blast or scream | 13 | 15:73 |  |
| 707 | 36 | يُوقِنُ | yūqinu | to be sure, to know without any doubt | 12 | 45:20 |  |
| 712 | 36 | سَقَىٰ | saqā | to give water to drink, to water | 12 | 26:79 |  |
| 713 | 36 | حَآجَّ | ḥājja | to argue with someone, to dispute | 12 | 2:258 |  |
| 714 | 36 | نُعْلِنُ | nuʿlinu | to say openly, to make known to everyone | 12 | 14:38 |  |
| 723 | 37 | لَحْمَ | laḥma | meat, the flesh of an animal | 12 | 49:12 |  |
| 724 | 37 | حَبِطَ | ḥabiṭa | to come to nothing, to be wasted and lost | 12 | 5:5 |  |
| 726 | 37 | يَحْذَرُ | yaḥdharu | to be careful, to watch out for danger | 12 | 9:64 |  |
| 727 | 37 | فَقِيرٌ | faqīrun | a poor person, someone in need | 12 | 28:24 |  |
| 730 | 37 | طِينٍ | ṭīnin | clay, wet earth or mud | 12 | 51:33 |  |
| 731 | 37 | أَفْوَٰه | afwāh | mouths | 12 | 36:65 |  |
| 732 | 37 | عَٰمِلٌ | ʿāmilun | a worker, someone who does the work | 12 | 39:39 |  |
| 733 | 37 | قَعَدَ | qaʿada | to sit, or to stay behind | 12 | 7:16 |  |
| 735 | 37 | أَدْرِىٓ | adrī | to know, to be aware of something | 12 | 21:111 |  |
| 737 | 37 | حَفِيظٌ | ḥafīẓun | guardian, one who watches over and keeps safe | 12 | 50:32 |  |
| 738 | 37 | وَقَعَ | waqaʿa | to fall, to happen | 12 | 10:51 |  |
| 740 | 37 | ٱلْفَتْحُ | al-fatḥu | victory, a win that opens the way | 12 | 32:28 |  |
| 741 | 38 | قَطَّعَ | qaṭṭaʿa | to cut into pieces, to chop | 12 | 7:124 |  |
| 742 | 38 | وِزْرَ | wizra | a heavy load, a burden of sin | 12 | 53:38 |  |
| 743 | 38 | يَجْحَدُ | yajḥadu | to deny what you know is true | 12 | 29:49 |  |
| 744 | 38 | خَٰلِقُ | khāliqu | a creator, one who makes things | 12 | 38:71 |  |
| 746 | 38 | بَدَأَ | badaʾa | to begin, to start something | 12 | 29:20 |  |
| 748 | 38 | سِنِينَ | sinīna | years | 12 | 26:205 |  |
| 749 | 38 | خَرَّ | kharra | to fall down, to drop to the ground | 12 | 22:31 |  |
| 752 | 38 | كَفُورٌ | kafūrun | very ungrateful, never thankful | 12 | 34:17 |  |
| 753 | 38 | مَوْعِد | mawʿid | a set time or place to meet | 12 | 18:58 |  |
| 757 | 38 | كَذَبَ | kadhaba | to lie, to say what is not true | 11 | 53:11 |  |
| 758 | 38 | عَرَضَ | ʿaraḍa | to show, to put in front of someone | 11 | 38:31 |  |
| 760 | 38 | يَقْرَبُ | yaqrabu | to come near, to get close | 11 | 17:32 |  |
| 761 | 39 | ثَمَن | thaman | a price, what you pay or get in return | 11 | 12:20 |  |
| 768 | 39 | ٱلْمَشْرِقُ | al-mashriqu | the east, where the sun rises | 11 | 37:5 |  |
| 769 | 39 | يَنَالُ | yanālu | to reach, to get or to touch | 11 | 2:124 |  |
| 771 | 39 | عَابِدٌ | ʿābidun | someone who worships | 11 | 109:4 |  |
| 773 | 39 | رَءُوفٌ | raʾūfun | very kind, gentle and caring | 11 | 24:20 |  |
| 775 | 39 | تَمَتَّعَ | tamattaʿa | to enjoy something, to get pleasure from it | 11 | 39:8 |  |
| 777 | 39 | ٱلْفَسَادُ | al-fasādu | corruption, spreading harm and disorder | 11 | 89:12 |  |
| 779 | 39 | حَسْب | ḥasb | enough, as much as is needed | 11 | 8:64 |  |
| 780 | 39 | سَخِرَ | sakhira | to make fun of someone, to laugh at them | 11 | 9:79 |  |
| 781 | 40 | نَفْع | nafʿ | benefit, something useful or helpful | 11 | 22:13 |  |
| 782 | 40 | ٱلسِّرَّ | as-sirra | a secret, something kept hidden | 11 | 20:7 |  |
| 784 | 40 | ضِعْفٌ | ḍiʿfun | double, two times as much | 11 | 17:75 |  |
| 786 | 40 | ٱلْعَلِىُّ | al-ʿaliyyu | high, most high, far above all | 11 | 42:4 |  |
| 787 | 40 | شَرَابٌ | sharābun | a drink, something you drink | 11 | 16:10 |  |
| 788 | 40 | عِنَب | ʿinab | grapes, or a grape vine | 11 | 78:32 |  |
| 790 | 40 | نَاصِرَ | nāṣira | a helper, someone who gives support | 11 | 86:10 |  |
| 793 | 40 | بَدَا | badā | to appear, to become clear or show up | 11 | 39:48 |  |
| 795 | 40 | أَذْهَبَ | adhhaba | to take away, to make something go | 11 | 35:34 |  |
| 801 | 41 | ٱلْقَوِىُّ | al-qawiyyu | strong, powerful | 11 | 42:19 |  |
| 803 | 41 | بَنَىٰ | banā | to build, to put something up | 11 | 91:5 |  |
| 805 | 41 | عَرَبِىٌّ | ʿarabiyyun | Arabic, in the Arabic language | 11 | 26:195 |  |
| 806 | 41 | ٱلْمَعْلُومِ | al-maʿlūmi | known, set, fixed in advance | 11 | 77:22 |  |
| 808 | 41 | يَسَّرَ | yassara | to make easy, to smooth the way | 11 | 87:8 |  |
| 809 | 41 | فَٰكِهَةٌ | fākihatun | fruit | 11 | 55:68 |  |
| 810 | 41 | سُورَةٌ | sūratun | a surah, one chapter of the Quran | 10 | 24:1 |  |
| 811 | 41 | حِجَارَةً | ḥijāratan | stones, rocks | 10 | 17:50 |  |
| 812 | 41 | يَصِلُ | yaṣilu | to reach, to join or to keep ties | 10 | 6:136 |  |
| 813 | 41 | دَم | dam | blood | 10 | 7:133 |  |
| 814 | 41 | مُسْتَقَرٌّ | mustaqarrun | a place to settle and rest | 10 | 75:12 |  |
| 815 | 41 | ٱلْعِجْلَ | al-ʿijla | a calf, a young cow | 10 | 2:92 |  |
| 817 | 41 | عَصَا | ʿaṣā | a staff, a walking stick | 10 | 7:107 |  |
| 821 | 42 | نَبَذَ | nabadha | to throw away, to cast something aside | 10 | 2:101 |  |
| 822 | 42 | ٱلْمَغْرِبِ | al-maghribi | the west, where the sun sets | 10 | 18:86 |  |
| 823 | 42 | تَقَبَّلَ | taqabbala | to accept kindly, to take with approval | 10 | 2:127 |  |
| 824 | 42 | يُضِيعُ | yuḍīʿu | to waste, to let something be lost | 10 | 11:115 |  |
| 825 | 42 | ٱلْخَيْرَٰتُ | al-khayrātu | good things, good deeds | 10 | 55:70 |  |
| 826 | 42 | مُصِيبَةٌ | muṣībatun | a hard blow, a disaster or misfortune | 10 | 2:156 |  |
| 827 | 42 | ٱلْمَرِيضِ | al-marīḍi | a sick person | 10 | 48:17 |  |
| 828 | 42 | لِبَاسٌ | libāsun | clothing, what you wear | 10 | 16:112 |  |
| 829 | 42 | ٱلْقَتْلُ | al-qatlu | killing, taking a life | 10 | 5:30 |  |
| 830 | 42 | سَرِيعُ | sarīʿu | quick, swift | 10 | 2:202 |  |
| 831 | 42 | أَحَقُّ | aḥaqqu | more deserving, having a better right | 10 | 9:62 |  |
| 832 | 42 | طَلَّقَ | ṭallaqa | to divorce, to end a marriage | 10 | 66:5 |  |
| 833 | 42 | فِئَةٌ | fiʾatun | a group of people, a band | 10 | 18:43 |  |
| 834 | 42 | يُثَبِّتُ | yuthabbitu | to make firm, to keep someone steady | 10 | 14:27 |  |
| 835 | 42 | مَرَّ | marra | to pass by, to go past | 10 | 11:38 |  |
| 837 | 42 | ٱلسَّعْىَ | as-saʿya | effort, striving | 10 | 92:4 |  |
| 838 | 42 | نَزَعَ | nazaʿa | to pull out, take away, strip off | 10 | 7:108 |  |
| 841 | 43 | عَشِىّ | ʿashiyy | evening, the late part of the day | 10 | 38:31 |  |
| 842 | 43 | أَمَدَّ | amadda | to supply generously, to help with more | 10 | 26:133 |  |
| 843 | 43 | كَىْ | kay | so that, in order to | 10 | 20:33 |  |
| 844 | 43 | اجْتَبَىٰ | ijtabā | to choose and pick out for oneself | 10 | 68:50 |  |
| 846 | 43 | صَاحِب | ṣāḥib | companion, friend, the one who is with you | 10 | 81:22 |  |
| 849 | 43 | ضَرّ | ḍarr | harm, hurt, trouble | 10 | 72:21 |  |
| 850 | 43 | رِجْسٌ | rijsun | filth, something dirty and disgusting | 10 | 10:100 |  |
| 852 | 43 | لَهْوٌ | lahwun | amusement, play, idle talk that wastes time | 10 | 29:64 |  |
| 857 | 43 | زَرْعٍ | zarʿin | crops, plants grown in fields | 10 | 16:11 |  |
| 858 | 43 | مُخْتَلِفٌ | mukhtalifun | different, of many kinds | 10 | 51:8 |  |
| 859 | 43 | ظَهَرَ | ẓahara | to appear, to become clear, to win out | 10 | 30:41 |  |
| 860 | 43 | ٱلْكَيْلُ | al-kaylu | measure, the amount you weigh or measure out | 10 | 26:181 |  |
| 863 | 44 | يَسْتَقِيمَ | yastaqīma | to stand firm, to stay straight and steady | 10 | 81:28 |  |
| 865 | 44 | ءَامِنِينَ | āminīna | people who are safe and secure | 10 | 15:46 |  |
| 868 | 44 | أَحْصَىٰ | aḥṣā | to count, to keep a full account of | 10 | 19:94 |  |
| 870 | 44 | صَدَّقَ | ṣaddaqa | to confirm as true, to believe and back up | 10 | 75:31 |  |
| 871 | 44 | طُغْيَٰن | ṭughyān | going too far, rebellion, crossing the limit | 9 | 2:15 |  |
| 872 | 44 | ٱلضَّلَٰلَةُ | aḍ-ḍalālatu | going the wrong way, being lost | 9 | 7:61 |  |
| 873 | 44 | تِجَٰرَةٌ | tijāratun | trade, business, buying and selling | 9 | 61:10 |  |
| 877 | 44 | تَبِعَ | tabiʿa | to follow, to come after | 9 | 2:38 |  |
| 878 | 44 | يَقْبَلُ | yaqbalu | to accept, to take what is offered | 9 | 42:25 |  |
| 881 | 45 | لَوْن | lawn | color, kind, shade | 9 | 16:13 |  |
| 882 | 45 | أَيَّدَ | ayyada | to strengthen, to back up with support | 9 | 8:62 |  |
| 883 | 45 | تَمَنَّىٰٓ | tamannā | to wish for something, to long for it | 9 | 53:24 |  |
| 886 | 45 | وَٰسِعٌ | wāsiʿun | vast, wide, with room for everything | 9 | 2:115 |  |
| 887 | 45 | بَشِيرٌ | bashīrun | someone who brings good news | 9 | 12:96 |  |
| 888 | 45 | طَهَّرَ | ṭahhara | to make clean and pure | 9 | 74:4 |  |
| 889 | 45 | سَحَابٌ | saḥābun | clouds, a cloud | 9 | 13:12 |  |
| 890 | 45 | حُبُّ | ḥubbu | love, deep liking | 9 | 38:32 |  |
| 893 | 45 | ٱلضَّرَّآءُ | aḍ-ḍarrāʾu | hardship, hard times, trouble | 9 | 11:10 |  |
| 894 | 45 | ٱلصِّيَامُ | aṣ-ṣiyāmu | fasting | 9 | 2:183 |  |
| 895 | 45 | ٱلْحَجُّ | al-ḥajju | the pilgrimage to Mecca | 9 | 2:197 |  |
| 896 | 45 | أَذًى | adhan | harm, hurt, something that annoys or bothers | 9 | 2:263 |  |
| 897 | 45 | فَرَضَ | faraḍa | to make something required, to set as a duty | 9 | 66:2 |  |
| 898 | 45 | مُبَشِّر | mubashshir | someone who brings good news | 9 | 25:56 |  |
| 900 | 45 | يُؤَاخِذُ | yuʾākhidhu | to hold someone to account, to punish | 9 | 16:61 |  |
| 901 | 46 | لَغْوٌ | laghwun | idle talk, empty words that mean nothing | 9 | 23:3 |  |
| 902 | 46 | أَرْبَعَةٌ | arbaʿatun | four, 4 | 9 | 2:226 |  |
| 903 | 46 | يُضَٰعِفُ | yuḍāʿifu | to multiply, to double what is given | 9 | 25:69 |  |
| 904 | 46 | عَامٌ | ʿāmun | year | 9 | 12:49 |  |
| 905 | 46 | ٱطْمَأَنَّ | iṭmaʾanna | to feel calm, to have a peaceful heart | 9 | 22:11 |  |
| 906 | 46 | ٱلْخَبِيثُ | al-khabīthu | bad, impure, rotten, evil | 9 | 5:100 |  |
| 907 | 46 | ارْتَابَ | irtāba | to doubt, to be unsure and suspicious | 9 | 29:48 |  |
| 909 | 46 | نَبَاتُ | nabātu | plants, growth that comes from the ground | 9 | 20:53 |  |
| 910 | 46 | هُنَالِكَ | hunālika | there, in that place, at that moment | 9 | 7:119 |  |
| 911 | 46 | طَيِّبَةٌ | ṭayyibatun | good, pure, pleasant | 9 | 3:38 |  |
| 913 | 46 | يُسَٰرِعُ | yusāriʿu | to hurry, to race to get ahead | 9 | 23:56 |  |
| 914 | 46 | غَلِيظٌ | ghalīẓun | harsh, severe; solemn (a promise) | 9 | 31:24 | Quran.com: "severe" (31:24), "solemn" (4:154). |
| 917 | 46 | يَتَسَآءَلُ | yatasāʾalu | to ask each other questions | 9 | 78:1 |  |
| 920 | 46 | رَمَىٰ | ramā | to throw, to hurl something at a target | 9 | 8:17 |  |
| 923 | 47 | أَضَلُّ | aḍallu | more lost, further off the right path | 9 | 25:44 |  |
| 928 | 47 | غِلٍّ | ghillin | a grudge; aghlāl: chains, shackles | 9 | 15:47 | 6 of its 9 places are aghlāl, "shackles, chains" (40:71). |
| 931 | 47 | عُنُق | ʿunuq | neck, necks | 9 | 38:33 |  |
| 932 | 47 | ءَاوَىٰٓ | āwā | to give shelter, to take someone in | 9 | 12:99 |  |
| 933 | 47 | ٱلسَّوْءِ | as-sawʾi | evil, harm, something bad | 9 | 19:28 |  |
| 934 | 47 | رَكِبَ | rakiba | to ride, to get on and travel | 9 | 84:19 |  |
| 936 | 47 | فَاعِلٌ | fāʿilun | someone who does something, a doer | 9 | 18:23 |  |
| 938 | 47 | أَقْبَلَ | aqbala | to come forward, to move toward someone | 9 | 28:31 |  |
| 939 | 47 | ٱلْقَرَارُ | al-qarāru | a settled place, firm ground to stay on | 9 | 14:29 |  |
| 942 | 48 | جَانِبِ | jānibi | side, direction, a part of a place | 9 | 19:52 |  |
| 943 | 48 | انْطَلَقَ | inṭalaqa | to set out, to leave and go on one's way | 9 | 68:23 |  |
| 944 | 48 | تَذْكِرَةٌ | tadhkiratun | a reminder, something that helps you remember | 9 | 74:54 |  |
| 945 | 48 | قَذَفَ | qadhafa | to throw, to cast something hard or far | 9 | 34:48 |  |
| 946 | 48 | يَنْطِقُ | yanṭiqu | to speak, to say words out loud | 9 | 53:3 |  |
| 947 | 48 | إِفْكٌ | ifkun | a lie, a false story made up about someone | 9 | 24:12 |  |
| 948 | 48 | فَصْلٌ | faṣlun | a clear decision that settles a matter | 9 | 77:13 |  |
| 950 | 48 | يَهْبِطُ | yahbiṭu | to go down, to come down from a higher place | 8 | 2:74 |  |
| 951 | 48 | رَاكِع | rākiʿ | someone who bows down in prayer | 8 | 2:43 |  |
| 953 | 48 | لَيْلَةُ | laylatu | night, one night | 8 | 97:1 |  |
| 956 | 48 | خَشْيَةِ | khashyati | fear mixed with deep respect | 8 | 23:57 |  |
| 957 | 48 | يَطْمَعُ | yaṭmaʿu | to hope eagerly, to want something very much | 8 | 74:15 |  |
| 958 | 48 | عُدْوَٰنَ | ʿudwāna | hostility, attacking others unfairly | 8 | 2:193 |  |
| 959 | 48 | خَفَّفَ | khaffafa | to make lighter, to ease a burden | 8 | 8:66 |  |
| 961 | 49 | بُرْهَٰنٌ | burhānun | proof, clear evidence | 8 | 4:174 |  |
| 963 | 49 | ٱبْتَلَىٰٓ | ibtalā | to test, to put someone through a trial | 8 | 33:11 |  |
| 966 | 49 | يُجِيبُ | yujību | to answer, to reply to a call | 8 | 27:62 |  |
| 968 | 49 | مِيقَٰتُ | mīqātu | an appointed time or place set in advance | 8 | 56:50 |  |
| 970 | 49 | ارْتَدَّ | irtadda | to turn back, to go back on one's faith | 8 | 14:43 |  |
| 971 | 49 | مَنَٰفِعُ | manāfiʿu | benefits, useful things | 8 | 36:73 |  |
| 972 | 49 | قَدَمَ | qadama | foot, the part of the body you stand on | 8 | 16:94 |  |
| 974 | 49 | ٱلصَّدَقَٰتُ | aṣ-ṣadaqātu | charity, gifts given to help others | 8 | 2:276 |  |
| 975 | 49 | ضَعِيف | ḍaʿīf | weak person, someone who has little power | 8 | 4:28 |  |
| 976 | 49 | ذَهَبٍ | dhahabin | gold | 8 | 43:53 |  |
| 978 | 49 | سَمَّىٰ | sammā | to name, to call something by a name | 8 | 76:18 |  |
| 981 | 50 | تَزْدَادُ | tazdādu | to grow in amount, to get more | 8 | 13:8 |  |
| 982 | 50 | مُبَارَكٌ | mubārakun | blessed, full of goodness | 8 | 21:50 |  |
| 983 | 50 | تَفَرَّقَ | tafarraqa | to split into groups, to scatter apart | 8 | 98:4 |  |
| 985 | 50 | جَنۢبِ | janbi | side, the side of the body or a place | 8 | 32:16 |  |
| 989 | 50 | قَرِينٌ | qarīnun | a close companion who stays with you | 8 | 37:51 |  |
| 990 | 50 | مِثْقَالُ | mithqālu | weight, the weight of something very small | 8 | 99:7 |  |
| 991 | 50 | نَفَرَ | nafara | to go out, to march out together | 8 | 9:122 |  |
| 992 | 50 | مَوَدَّةٌ | mawaddatun | love, close affection between people | 8 | 60:7 |  |
| 993 | 50 | كَفَّ | kaffa | to hold back, to stop oneself or others | 8 | 48:24 |  |
| 994 | 50 | ٱلْيَقِينُ | al-yaqīnu | certainty, being sure | 8 | 69:51 |  |
| 995 | 50 | يَئِسَ | yaʾisa | to lose hope, to give up | 8 | 60:13 |  |
| 996 | 50 | لَعِبٌ | laʿibun | play, a game, fun without a serious purpose | 8 | 6:32 |  |
| 998 | 50 | ظَٰهِرَ | ẓāhira | outer, what can be seen; dominant | 8 | 6:120 | "Dominant" in 40:29 and 61:14 (Sahih International). |
| 1000 | 50 | يَنْتَظِرُ | yantaẓiru | to wait, to look forward to what comes | 8 | 33:23 |  |
