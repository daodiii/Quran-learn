# Flashcards: meaning check for the 200 v1 words

Status: **checked by Claude and approved by the owner on 2026-12-13.** Spec:
`2026-12-13-flashcards-design.md`. Task T3 in `tasks/flashcards-todo.md`.

How it was checked: every meaning was read against how the word is used in the Quran (the corpus file, with the
example ayah and first use below). Meanings come from the finder's plain-English layer. Fixes are in
`src/data/flashcards/overrides.json`, each with its reason, and `npm run flashcards:data` rebuilds the cards.
Arabic is always a real Quran spelling (a test checks this).

- 200 words, 41 changed (meaning, Arabic or transliteration), 159 kept as they are.
- "ok, was flagged": the finder marks these as not yet confirmed by a reader. They were checked here.
- Finder follow-up: some fixes also apply to the finder (بَنِىٓ "my son" is wrong for most of its 80 uses; the
  transliteration slips). They are fixed for the cards only; the finder fix is T3b.

**Sign-off:** "Meanings approved", the owner, 2026-12-13. Spec success criterion 6 is met for Sets 1–10.

### Set 1 (32.7% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 1 | مِن | min | from, of, out of | 3067 | 2:4 · 56:13 | ok |  |
| 2 | ٱللَّهُ | allāhu | Allah, God | 2699 | 1:1 · 112:2 | changed | Long vowel missing. |
| 3 | فِى | fī | in, inside, among | 1675 | 2:2 · 20:32 | changed | Long vowel missing. |
| 4 | قَالَ | qāla | to say, to speak | 1618 | 2:8 · 20:19 | ok |  |
| 5 | إِنَّ | inna | indeed, truly | 1536 | 2:6 · 37:4 | ok |  |
| 6 | مَا | mā | what, that which | 1476 | 2:3 · 53:54 | ok |  Look-alike: shows its ayah line on the front. |
| 7 | عَلَىٰ | ʿalā | on, upon, over | 1445 | 1:7 · 36:4 | ok |  |
| 8 | ٱلَّذِى | alladhī | who, which, that | 1442 | 1:7 · 53:33 | changed | Long vowel missing. |
| 9 | لَا | lā | not, no | 1406 | 1:7 · 69:39 | ok |  Look-alike: shows its ayah line on the front. |
| 10 | كَانَ | kāna | was, to be (was: to be, to exist) | 1358 | 2:10 · 54:16 | changed | In the Quran kāna is nearly always "was". |
| 11 | هُوَ | huwa | he, it (was: grammar label) | 1118 | 2:22 · 86:14 | changed | Plain words instead of grammar labels. |
| 12 | رَبُّ | rabbu | Lord, master | 975 | 1:2 · 7:122 | ok |  |
| 13 | هُمْ | hum | they (was: grammar label) | 906 | 2:4 · 23:10 | changed | Standalone hum is "they"; "them" is the attached ending. |
| 14 | مَن | man | who, whoever | 834 | 2:8 · 79:37 | ok |  |
| 15 | إِلَىٰ | ilā | to, toward, until | 742 | 2:4 · 75:23 | ok |  |
| 16 | مَا | mā | not, no | 705 | 2:8 · 37:162 | ok |  Look-alike: shows its ayah line on the front. |
| 17 | إِلَّا | illā | except, but, only | 660 | 2:9 · 70:22 | ok |  |
| 18 | إِن | in | if | 571 | 2:23 · 26:205 | ok |  |
| 19 | ءَامَنَ | āmana | to believe, to have faith | 537 | 2:3 · 40:38 | ok |  |
| 20 | أَن | an | that, to | 535 | 2:26 · 80:2 | ok |  |

### Set 2 (9.9% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 21 | أَنتُمْ | antum | you (all) (was: grammar label) | 530 | 2:22 · 26:76 | changed | Plain words instead of grammar labels. |
| 22 | ذَٰلِكَ | dhālika | that, that one | 520 | 2:2 · 68:13 | ok |  |
| 23 | ٱلْأَرْضُ | al-ʾarḍu | earth, land, ground | 461 | 2:11 · 84:3 | ok |  |
| 24 | عَن | ʿan | from, about, away from | 417 | 2:36 · 74:41 | ok |  |
| 25 | قَدْ | qad | already, indeed | 406 | 2:60 · 23:1 | ok |  |
| 26 | يَوْمُ | yawmu | day, time | 405 | 1:4 · 1:4 | ok |  |
| 27 | إِذَا | idhā | when, whenever | 405 | 2:11 · 53:1 | ok |  |
| 28 | قَوْمٌ | qawmun | people, nation, folk | 383 | 2:54 · 15:62 | ok |  |
| 29 | عَلِمَ | ʿalima | to know, to be aware of | 382 | 2:13 · 8:23 | ok |  |
| 30 | ءَايَةٌ | āyatun | sign, verse, miracle | 382 | 2:39 · 79:20 | ok |  |
| 31 | كُلُّ | kullu | all, every, each | 358 | 2:20 · 38:37 | ok |  |
| 32 | لَمْ | lam | did not (was: not) | 353 | 2:6 · 112:3 | changed | lam turns the verb into the past: "did not". |
| 33 | أَنَّ | anna | that (was: that, because) | 343 | 2:25 · 104:3 | changed | "because" belongs to li-anna; transliteration was "an-na". |
| 34 | جَعَلَ | jaʿala | to make, to place, to set | 340 | 2:19 · 71:19 | ok |  |
| 35 | ثُمَّ | thumma | then, after that | 338 | 2:28 · 74:21 | ok |  |
| 36 | لَا | lā | do not | 332 | 2:11 · 96:19 | ok |  Look-alike: shows its ayah line on the front. |
| 37 | رَسُولٌ | rasūlun | messenger | 332 | 2:87 · 26:107 | ok |  |
| 38 | عَذَابٌ | ʿadhābun | punishment (was: punishment, suffering that comes as a result of wrongdoing) | 322 | 2:7 · 37:9 | changed | Shorter; the long version read like an explanation. |
| 39 | هَٰذَا | hādhā | this, this one | 317 | 2:25 · 37:61 | ok |  |
| 40 | ٱلسَّمَآءُ | as-samāʾu | sky, heaven, the heavens | 310 | 2:19 · 77:9 | ok |  |

### Set 3 (6.4% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 41 | نَفْسٌ | nafsun | soul, self, person | 295 | 2:9 · 89:27 | ok |  |
| 42 | كَفَرَ | kafara | to disbelieve, to refuse to believe | 289 | 2:6 · 54:14 | ok |  |
| 43 | شَىْءٌ | shayʾun | thing, something, anything | 283 | 2:20 · 78:29 | changed | Transliteration was "shāʾun". |
| 44 | أَوْ | aw | or, either | 280 | 2:19 · 77:6 | ok |  |
| 45 | جَآءَ | jāʾa | to come, to arrive | 278 | 2:71 · 15:61 | ok |  |
| 46 | عَمِلَ | ʿamila | to do, to work, to act | 276 | 2:25 · 30:44 | ok |  |
| 47 | آتَى | ātā | to give, to grant | 271 | 2:43 · 37:117 | ok |  |
| 48 | رَءَا | raʾā | to see, to look and notice | 271 | 2:55 · 16:85 | ok |  |
| 49 | أَتَىٰ | atā | to come; with bi-: to bring (was: to come, to arrive) | 264 | 2:23 · 20:60 | changed | Same meaning as jāʾa otherwise; atā bi- "to bring" is common. |
| 50 | كِتَٰبٌ | kitābun | book, scripture, writing | 260 | 2:2 · 83:9 | ok |  |
| 51 | بَيْنَ | bayna | between, among | 243 | 2:66 · 25:38 | ok |  |
| 52 | ٱلْحَقُّ | al-ḥaqqu | truth, what is right, what is due | 242 | 2:26 · 51:19 | ok |  |
| 53 | ٱلنَّاسُ | an-nāsu | people, mankind, humans | 241 | 2:8 · 114:2 | ok |  |
| 54 | إِذْ | idh | when, at the time that | 239 | 2:30 · 74:33 | ok |  |
| 55 | شَآءَ | shāʾa | to will, to wish, to want | 236 | 2:20 · 74:55 | ok |  |
| 56 | أُو۟لَٰٓئِكَ | ūlāʾika | those, those ones | 204 | 2:5 · 56:11 | ok |  |
| 57 | قَبْلُ | qablu | before, earlier | 197 | 2:4 · 15:27 | ok |  |
| 58 | بَعْدِ | baʿdi | after, afterwards, later | 196 | 2:27 · 26:120 | ok |  |
| 59 | مُؤْمِنٌ | muʾminun | believer | 195 | 2:8 · 9:10 | ok |  |
| 60 | هِىَ | hiya | she, it (was: grammar label) | 189 | 2:68 · 79:13 | changed | Plain words; transliteration was "hia". |

### Set 4 (4.3% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 61 | لَوْ | law | if, if only | 185 | 2:20 · 56:76 | ok |  |
| 62 | خَلَقَ | khalaqa | to create (was: to create, to make from nothing) | 184 | 2:21 · 55:3 | changed | "from nothing" does not fit every use (created from clay). |
| 63 | أَنزَلَ | anzala | to send down, to reveal | 183 | 2:4 · 47:9 | ok |  |
| 64 | كَذَّبَ | kadhdhaba | to deny, to call something a lie (was: to deny, to say something true is false) | 176 | 2:39 · 75:32 | changed | Closer to the word. |
| 65 | ٱلسَّبِيلُ | as-sabīlu | path, way, road | 176 | 2:108 · 80:20 | ok |  |
| 66 | نَحْنُ | naḥnu | we (was: grammar label) | 174 | 2:11 · 26:138 | changed | Standalone naḥnu is "we". |
| 67 | دَعَا | daʿā | to call, to ask for help, to pray to | 170 | 2:23 · 41:33 | ok |  |
| 68 | ٱتَّقَىٰ | ittaqā | to fear God, to be careful to do right | 166 | 2:21 · 7:35 | changed | Transliteration was "at-taqā". |
| 69 | أَمْرُ | amru | matter, affair, command | 166 | 2:109 · 26:151 | ok |  |
| 70 | عَلِيمٌ | ʿalīmun | all-knowing, knows everything fully | 163 | 2:29 · 7:112 | ok |  |
| 71 | إِنَّمَا | innamā | only, nothing but | 162 | 2:11 · 51:5 | changed | this mā only occurs inside innamā |
| 72 | أَنتَ | anta | you (one man) (was: grammar label) | 161 | 2:30 · 35:23 | changed | Plain words instead of grammar labels. |
| 73 | عِندَ | ʿinda | at, with, near | 160 | 2:54 · 53:14 | ok |  |
| 74 | مَعَ | maʿa | with, together with, along with | 159 | 2:14 · 74:45 | ok |  |
| 75 | بَعْضُ | baʿḍu | some, part, portion | 157 | 2:36 · 26:198 | ok |  |
| 76 | لَمَّا | lammā | when, as soon as | 156 | 2:17 · 36:32 | ok |  |
| 77 | أَيُّهَا | ayyuhā | O (calling someone) (was: O you, O people) | 153 | 2:21 · 36:59 | changed | It is the call itself, as in yā ayyuhā alladhīna āmanū. |
| 78 | خَيْرٌ | khayrun | good, better | 148 | 2:54 · 87:17 | ok |  |
| 79 | إِلَٰهٌ | ilāhun | god, a deity | 147 | 2:133 · 114:3 | ok |  |
| 80 | أَنَا۠ | anā | I (was: grammar label) | 146 | 2:152 · 26:114 | changed | Standalone anā is "I". |

### Set 5 (3.4% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 81 | ٱلنَّارُ | an-nāru | fire | 145 | 2:17 · 101:11 | ok |  |
| 82 | هَدَى | hadā | to guide, to show the right way | 144 | 1:6 · 20:79 | ok |  |
| 83 | غَيْرُ | ghayru | other than, apart from, without | 144 | 1:7 · 74:10 | ok |  |
| 84 | أَرَادَ | arāda | to want, to intend, to wish for | 139 | 2:26 · 36:82 | ok |  |
| 85 | مُوسَىٰ | mūsā | Musa, Moses | 136 | 2:51 · 7:122 | ok |  |
| 86 | ٱتَّبَعَ | ittabaʿa | to follow, to go after someone or something | 136 | 2:102 · 16:123 | changed | Transliteration was "at-tabaʿa". |
| 87 | دُونِ | dūni | other than, apart from, below | 135 | 2:23 · 53:58 | ok |  |
| 88 | ٱلْءَاخِرَةِ | al-ākhirati | the Hereafter; last (was: the next life, the hereafter; also last) | 133 | 2:4 · 75:21 | changed | Most uses are al-ākhira; the face was the bare dictionary form. |
| 89 | قَلْبٌ | qalbun | heart | 132 | 2:7 · 50:37 | ok |  |
| 90 | عَبْدُ | ʿabdu | servant, worshipper | 131 | 2:23 · 50:8 | ok |  |
| 91 | أَرْسَلَ | arsala | to send someone out, to dispatch | 130 | 2:119 · 26:17 | ok |  |
| 92 | أَخَذَ | akhadha | to take, to grab or seize | 127 | 2:48 · 11:102 | ok |  |
| 93 | أَهْلُ | ahlu | people, family, those who belong to a place or group | 127 | 2:105 · 15:67 | ok |  |
| 94 | أَمْ | am | or | 124 | 2:6 · 37:156 | ok |  |
| 95 | ٱتَّخَذَ | ittakhadha | to take for oneself, to adopt or choose | 124 | 2:51 · 19:88 | changed | Transliteration was "at-takhadha". |
| 96 | لَعَلَّ | laʿalla | perhaps, so that, hoping | 123 | 2:21 · 42:17 | ok |  |
| 97 | عَبَدَ | ʿabada | to worship, to serve God | 122 | 1:5 · 37:161 | ok |  |
| 98 | بَلْ | bal | no, rather, but | 122 | 2:88 · 37:12 | ok |  |
| 99 | يَدُ | yadu | hand | 120 | 2:66 · 48:10 | ok |  |
| 100 | ٱلْكَٰفِرُونَ | al-kāfirūna | unbelievers | 119 | 2:19 · 109:1 | ok |  |

### Set 6 (2.6% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 101 | رَحْمَةٌ | raḥmatun | mercy, kindness | 114 | 2:64 · 21:107 | ok |  |
| 102 | إِنْ | in | not, there is not | 114 | 2:78 · 35:23 | ok, was flagged |  |
| 103 | ٱلرَّحِيمُ | ar-raḥīmu | the Merciful, always kind and caring | 112 | 1:1 · 1:3 | ok |  |
| 104 | ظَلَمَ | ẓalama | to do wrong, to treat someone unfairly | 110 | 2:54 · 27:11 | ok |  |
| 105 | لَن | lan | will never | 106 | 2:24 · 84:14 | ok |  |
| 106 | سَأَلَ | saʾala | to ask, to question or request | 106 | 2:61 · 70:1 | ok |  |
| 107 | وَجَدَ | wajada | to find, to come across | 106 | 2:96 · 12:75 | ok |  |
| 108 | عِلْمٌ | ʿilmun | knowledge, knowing | 105 | 2:32 · 53:35 | ok |  |
| 109 | ظَالِمٌ | ẓālimun | wrongdoer | 105 | 2:35 · 25:27 | ok |  |
| 110 | أَجْرٌ | ajrun | reward, payment for work done | 105 | 2:62 · 11:115 | ok |  |
| 111 | عَظِيمٌ | ʿaẓīmun | great, huge, mighty | 104 | 2:7 · 83:5 | ok |  |
| 112 | أَخْرَجَ | akhraja | to bring out, to take out or drive out | 99 | 2:22 · 87:4 | ok |  |
| 113 | جَنَّةٌ | jannatun | garden, Paradise (was: garden, a place with trees and water) | 96 | 2:25 · 53:15 | changed | In the Quran it most often means Paradise. |
| 114 | حَتَّىٰ | ḥattā | until, up to, even | 95 | 2:55 · 37:174 | ok |  |
| 115 | مَا | mā | what? (a question) (was: what) | 95 | 2:68 · 69:2 | changed | Tells it apart from the other mā cards. Look-alike: shows its ayah line on the front. |
| 116 | أَكَلَ | akala | to eat, to take food | 93 | 2:35 · 5:3 | ok |  |
| 117 | هَلْ | hal | is…? does…? (a yes-or-no question) (was: is it, do, does) | 93 | 2:210 · 26:203 | changed | hal only marks a question. |
| 118 | ٱلدِّينُ | ad-dīnu | religion, way of life, also judgment | 92 | 1:4 · 1:4 | ok |  |
| 119 | ٱلْقَوْلُ | al-qawlu | word, saying, speech | 92 | 2:59 · 51:8 | ok |  |
| 120 | ذُو | dhū | owner of, one who has | 90 | 2:83 · 53:6 | changed | Transliteration was "dhuw". |

### Set 7 (2.2% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 121 | لَيْسَ | laysa | is not, are not | 89 | 2:113 · 56:2 | ok |  |
| 122 | فَعَلَ | faʿala | to do, to act or carry out | 88 | 2:24 · 89:6 | ok |  |
| 123 | مَلَكٌ | malakun | angel | 88 | 2:30 · 32:11 | ok |  |
| 124 | مَثَلُ | mathalu | example, picture, comparison | 87 | 2:17 · 43:8 | ok |  |
| 125 | نَظَرَ | naẓara | to look, to consider, or to wait | 87 | 2:50 · 74:21 | ok |  |
| 126 | وَلِىٌّ | waliyyun | close friend, protector, helper | 86 | 2:107 · 7:196 | changed | Transliteration was "walilun". |
| 127 | ٱلْمَالُ | al-mālu | money, wealth, what a person owns | 86 | 2:155 · 89:20 | ok |  |
| 128 | هُدًى | hudan | guidance | 85 | 2:2 · 27:2 | ok |  |
| 129 | حَكِيمٌ | ḥakīmun | wise | 84 | 2:32 · 36:2 | ok |  |
| 130 | ذَكَرَ | dhakara | to remember, to mention | 84 | 2:40 · 6:118 | ok |  |
| 131 | فَضْلُ | faḍlu | favour, generosity | 84 | 2:64 · 4:70 | ok |  |
| 132 | ٱلصَّلَوٰةُ | aṣ-ṣalātu | prayer, the set prayer Muslims pray | 83 | 2:3 · 8:3 | ok |  |
| 133 | مَا | mā | that, as long as (was: what, as, like) | 83 | 2:13 · 3:172 | changed | This mā joins a verb to the sentence (bimā kānū…, mā dumtu ḥayyan). Look-alike: shows its ayah line on the front. |
| 134 | قَتَلَ | qatala | to kill, to put to death | 83 | 2:54 · 51:10 | ok |  |
| 135 | خَافَ | khāfa | to fear, to be afraid | 83 | 2:182 · 55:46 | ok |  |
| 136 | ٱلَّيْلُ | al-laylu | night, the dark hours | 82 | 2:164 · 78:10 | changed | Real Quran spelling instead of the bare dictionary form. |
| 137 | كَيْفَ | kayfa | how, in what way? | 80 | 2:28 · 74:19 | ok |  |
| 138 | ٱلشَّيْطَٰنُ | ash-shayṭānu | Shaytan, the devil | 80 | 2:36 · 4:120 | ok |  |
| 139 | بَنِىٓ | banī | sons of, children of (was: my son, my dear boy) | 80 | 2:40 · 26:59 | changed | 80 uses are mostly Banī Isrāʾīl; the finder says "my son", which fits only a few. |
| 140 | رَجَعَ | rajaʿa | to return, to go back | 79 | 2:18 · 7:150 | ok |  |

### Set 8 (2% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 141 | أَصْحَٰبُ | aṣḥābu | companions, people who belong together ("people of the Garden") | 78 | 2:39 · 74:39 | ok |  |
| 142 | تَوَلَّىٰ | tawallā | to turn away, or to take someone as a friend | 78 | 2:64 · 53:33 | ok |  |
| 143 | سَمِعَ | samiʿa | to hear, to listen | 78 | 2:75 · 58:1 | ok |  |
| 144 | أَكْثَرُ | aktharu | most, the majority, more | 78 | 2:100 · 37:71 | ok |  |
| 145 | أَمَرَ | amara | to command, to order someone | 77 | 2:27 · 96:12 | ok |  |
| 146 | جَهَنَّمُ | jahannamu | Jahannam, Hell | 77 | 2:206 · 14:29 | ok |  |
| 147 | زَوْجٍ | zawjin | spouse, partner | 76 | 2:25 · 26:7 | ok |  |
| 148 | دَخَلَ | dakhala | to enter, to go into | 76 | 2:58 · 71:28 | ok |  |
| 149 | ٱلْحَيَوٰةُ | al-ḥayātu | life | 76 | 2:85 · 79:38 | ok |  |
| 150 | ذِكْرٌ | dhikrun | remembrance, reminder, mention | 76 | 2:200 · 38:1 | ok |  |
| 151 | مِثْلُ | mithlu | like, the same as, equal to | 75 | 2:23 · 23:81 | ok |  |
| 152 | ٱلنَّبِىُّ | an-nabiyyu | prophet | 75 | 2:61 · 43:6 | changed | Transliteration was "an-nabibu". |
| 153 | أَخٌ | akhun | brother | 75 | 2:178 · 12:77 | ok |  |
| 154 | خَٰلِدٌ | khālidun | one who stays forever | 74 | 2:25 · 47:15 | ok |  |
| 155 | فِرْعَوْنُ | firʿawnu | Pharaoh, the king of Egypt in the story of Musa | 74 | 2:49 · 85:18 | ok |  |
| 156 | ٱلدُّنْيَا | ad-dunyā | this world, the nearer life (was: of this world, close by) | 74 | 2:85 · 79:38 | changed | Its main Quran use is al-ḥayāt ad-dunyā. |
| 157 | أَحَدٌ | aḥadun | one, anyone, someone | 74 | 2:96 · 89:26 | ok |  |
| 158 | أَطَاعَ | aṭāʿa | to obey, to do what is asked | 74 | 2:285 · 4:80 | ok |  |
| 159 | ٱلْعَٰلَمِينَ | al-ʿālamīna | the worlds, all creation | 73 | 1:2 · 1:2 | ok |  |
| 160 | جَزَىٰ | jazā | to repay, to give back a reward or punishment | 73 | 2:48 · 37:110 | ok |  |

### Set 9 (1.8% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 161 | أَلِيمٌ | alīmun | painful, very hurtful | 72 | 2:10 · 84:24 | ok |  |
| 162 | أَوْحَىٰ | awḥā | to send a message by inspiration, to reveal | 72 | 3:44 · 99:5 | ok |  |
| 163 | ٱلْمُبِينُ | al-mubīnu | clear, easy to see or understand | 72 | 10:61 · 26:195 | ok |  |
| 164 | ٱلْإِنسَٰنُ | al-ʾinsānu | human being, person, mankind | 71 | 2:60 · 55:3 | ok |  |
| 165 | أَشْرَكَ | ashraka | to put partners beside God | 71 | 2:96 · 18:38 | ok |  |
| 166 | وَجْهُ | wajhu | face | 71 | 2:112 · 92:20 | ok |  |
| 167 | عَمَلٌ | ʿamalun | deed, action, work | 71 | 2:139 · 25:23 | ok |  |
| 168 | أَلْقَى | alqā | to throw, to cast or put down | 71 | 2:195 · 75:15 | changed | Transliteration was "al-qā". |
| 169 | ٱلْقِيَٰمَةِ | al-qiyāmati | the Day of Rising, when everyone is brought back to life | 70 | 2:85 · 75:1 | ok |  |
| 170 | وَعَدَ | waʿada | to promise, to give someone one's word | 70 | 2:268 · 5:9 | ok |  |
| 171 | يَوْمَئِذٍ | yawmaʾidhin | on that day | 70 | 3:167 · 52:11 | ok |  |
| 172 | إِبْرَٰهِيمُ | ibrāhīmu | Abraham, the prophet Ibrahim | 69 | 2:124 · 37:109 | changed | Quran spelling. |
| 173 | أَنفَقَ | anfaqa | to spend, to give money for a good cause | 68 | 2:3 · 18:42 | ok |  |
| 174 | ٱلْقُرْءَانُ | al-qurʾānu | the Quran | 68 | 2:185 · 55:2 | ok |  |
| 175 | لَٰكِنِ | lākini | but, however | 65 | 2:12 · 19:38 | ok |  |
| 176 | غَفَرَ | ghafara | to forgive, to pardon | 65 | 2:58 · 36:27 | ok |  |
| 177 | بَيْتٌ | baytun | house, home | 65 | 2:125 · 106:3 | ok |  |
| 178 | ٱلْيَمِينِ | al-yamīni | right hand, right side, also an oath | 65 | 2:224 · 56:38 | ok |  |
| 179 | أَضَلَّ | aḍalla | to lead astray, to make someone lose the way | 64 | 2:26 · 36:62 | ok |  |
| 180 | أُمَّةٌ | ummatun | community, nation, a group of people with one way | 64 | 2:128 · 7:181 | ok |  |

### Set 10 (1.6% of the Quran's words)

| # | Arabic | Say it | Meaning on the card | Times | First use · example | Status | Note |
|---|---|---|---|---|---|---|---|
| 181 | ءَابَآءِ | ābāʾi | fathers, forefathers | 64 | 2:133 · 24:31 | changed | Quran spelling. |
| 182 | أَصَابَ | aṣāba | to strike, to befall (was: to hit, to reach someone) | 64 | 2:156 · 38:36 | changed | Used for what happens to people (a disaster struck them). |
| 183 | يُحِبُّ | yuḥibbu | to love (he loves) (was: to love, to be fond of) | 64 | 2:165 · 7:55 | changed | The past form never occurs alone; yuḥibbu occurs 39 times. |
| 184 | ٱلْمَآءُ | al-māʾu | water | 63 | 2:22 · 56:68 | ok |  |
| 185 | تَابَ | tāba | to repent, to turn back to God | 63 | 2:37 · 20:82 | ok |  |
| 186 | ٱلْعَزِيزُ | al-ʿazīzu | mighty, strong, hard to defeat | 63 | 2:129 · 26:217 | ok |  |
| 187 | نَزَّلَ | nazzala | to send down, to reveal step by step | 62 | 2:23 · 15:6 | ok |  |
| 188 | ٱلصَّٰلِحَٰتِ | aṣ-ṣāliḥāti | good deeds | 62 | 2:25 · 29:9 | ok |  |
| 189 | ٱبْنُ | ibnu | son, child | 62 | 2:49 · 19:34 | changed | Transliteration was "abnu". |
| 190 | كَسَبَ | kasaba | to earn, to gain through what one does | 62 | 2:79 · 111:2 | ok |  |
| 191 | غَفُورٌ | ghafūrun | the Forgiving, always ready to forgive | 62 | 2:173 · 85:14 | ok |  |
| 192 | رَزَقَ | razaqa | to provide, to give food and what a person needs | 61 | 2:3 · 8:3 | ok |  |
| 193 | أَوَّلُ | awwalu | first, earliest | 61 | 2:41 · 39:12 | ok |  |
| 194 | يَتْلُوا۟ | yatlū | to recite (he recites) (was: to recite, to read aloud) | 61 | 2:44 · 98:2 | changed | Quran spelling; the bare form does not occur alone. |
| 195 | ٱلصَّٰلِحُ | aṣ-ṣāliḥu | good, righteous | 60 | 2:62 · 11:46 | ok |  |
| 196 | صَادِقَ | ṣādiqa | truthful, honest, someone who tells the truth | 59 | 2:23 · 19:54 | ok |  |
| 197 | نَصَرَ | naṣara | to help, to give victory | 59 | 2:48 · 37:116 | ok |  |
| 198 | ٱلنِّسَآءُ | an-nisāʾu | women, wives | 59 | 2:49 · 7:81 | ok |  |
| 199 | قَضَىٰٓ | qaḍā | to decide, to decree, to finish a matter | 59 | 2:117 · 2:117 | ok |  |
| 200 | صَبَرَ | ṣabara | to be patient, to stay firm when things are hard | 58 | 2:61 · 42:43 | ok |  |
