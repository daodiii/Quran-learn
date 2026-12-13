// Flashcard mockup data. Set 1 = the 20 most common lemmas of the Quran, counted from the
// Quranic Arabic Corpus 0.4 (build-data.py). Meanings follow the 200-words page. Example ayahs
// come from the word-by-word surahs the site already ships (public/data/home-reader), picked by hand
// (build-data.py's automatic pick was wrong for some words). Pronouns have no corpus lemma, so they
// are grouped by person and number. Shares per set (Sets 1-10) were measured the same way: 66.3% together.
window.FC_DATA = {
  total: 77429,
  setShare: [32.3, 9.8, 6.4, 4.2, 3.4, 2.7, 2.2, 2.0, 1.8, 1.6],
  set1: [
    { ar: 'مِن', tr: 'min', m: 'from, of', pos: 'little word', root: null, n: 3067,
      ex: { ref: 'Al-Ghashiyah 88:5', w: ['تُسْقَىٰ', 'مِنْ', 'عَيْنٍ', 'آنِيَةٍ'], i: 1, en: 'They will be given drink from a boiling spring' } },
    { ar: 'اللَّه', tr: 'Allāh', m: 'Allah, God', pos: 'noun', root: 'ء ل ه', n: 2699,
      ex: { ref: 'Al-Ikhlas 112:2', w: ['اللَّهُ', 'الصَّمَدُ'], i: 0, en: 'Allah, the Eternal Refuge' } },
    { ar: 'فِي', tr: 'fī', m: 'in, within', pos: 'little word', root: null, n: 1675 },
    { ar: 'قَالَ', tr: 'qāla', m: 'to say', pos: 'verb', root: 'ق و ل', n: 1618, lessons: ['1.1 Script and vowels', '3.5 Past tense'],
      ex: { ref: 'Al-Kafirun 109:1', w: ['قُلْ', 'يَا', 'أَيُّهَا', 'الْكَافِرُونَ'], i: 0, en: 'Say: O disbelievers', note: 'قُلْ (qul, "say!") is a form of قَالَ.' } },
    { ar: 'إِنَّ', tr: 'inna', m: 'indeed, truly', pos: 'little word', root: null, n: 1536,
      ex: { ref: 'Al-Kawthar 108:1', w: ['إِنَّا', 'أَعْطَيْنَاكَ', 'الْكَوْثَرَ'], i: 0, en: 'Indeed, We have granted you al-Kawthar' } },
    { ar: 'مَا', tr: 'mā', m: 'what, that which', pos: 'little word', root: null, n: 1476,
      ex: { ref: 'Al-Kafirun 109:2', w: ['لَا', 'أَعْبُدُ', 'مَا', 'تَعْبُدُونَ'], i: 2, en: 'I do not worship what you worship' } },
    { ar: 'عَلَى', tr: 'ʿalā', m: 'on, upon, over', pos: 'little word', root: null, n: 1445 },
    { ar: 'الَّذِي', tr: 'alladhī', m: 'who, which, that', pos: 'little word', root: null, n: 1442,
      ex: { ref: 'Ash-Sharh 94:3', w: ['الَّذِي', 'أَنقَضَ', 'ظَهْرَكَ'], i: 0, en: 'Which had weighed upon your back' } },
    { ar: 'لَا', tr: 'lā', m: 'not, no', pos: 'little word', root: null, n: 1406,
      ex: { ref: 'Al-Kafirun 109:2', w: ['لَا', 'أَعْبُدُ', 'مَا', 'تَعْبُدُونَ'], i: 0, en: 'I do not worship what you worship' } },
    { ar: 'كَانَ', tr: 'kāna', m: 'to be', pos: 'verb', root: 'ك و ن', n: 1358,
      ex: { ref: 'Al-Ikhlas 112:4', w: ['وَلَمْ', 'يَكُن', 'لَّهُ', 'كُفُوًا', 'أَحَدٌ'], i: 1, en: 'And there is none comparable to Him' } },
    { ar: 'هُوَ', tr: 'huwa', m: 'he, it (also -hu, -hi: him, his)', pos: 'pronoun', root: null, n: 1118,
      ex: { ref: 'Al-Ikhlas 112:1', w: ['قُلْ', 'هُوَ', 'اللَّهُ', 'أَحَدٌ'], i: 1, en: 'Say: He is Allah, [the] One' } },
    { ar: 'رَبّ', tr: 'rabb', m: 'Lord, master', pos: 'noun', root: 'ر ب ب', n: 975, lessons: ['1.1 Script and vowels', '1.7 Masculine and feminine'],
      ex: { ref: 'Al-Fatiha 1:2', w: ['الْحَمْدُ', 'لِلَّهِ', 'رَبِّ', 'الْعَالَمِينَ'], i: 2, en: 'All praise is due to Allah, Lord of the worlds' } },
    { ar: 'هُمْ', tr: 'hum', m: 'they, them (also -hum: their)', pos: 'pronoun', root: null, n: 906,
      ex: { ref: 'Al-Maʿun 107:5', w: ['الَّذِينَ', 'هُمْ', 'عَن', 'صَلَاتِهِمْ', 'سَاهُونَ'], i: 1, en: 'Who are heedless of their prayer' } },
    { ar: 'إِلَى', tr: 'ilā', m: 'to, toward', pos: 'little word', root: null, n: 742 },
    { ar: 'مَا', tr: 'mā', m: 'not', pos: 'little word', root: null, n: 705 },
    { ar: 'مَن', tr: 'man', m: 'who, whoever', pos: 'little word', root: null, n: 650 },
    { ar: 'إِن', tr: 'in', m: 'if', pos: 'little word', root: null, n: 571 },
    { ar: 'إِلَّا', tr: 'illā', m: 'except, only', pos: 'little word', root: null, n: 558 },
    { ar: 'آمَنَ', tr: 'āmana', m: 'to believe', pos: 'verb', root: 'ء م ن', n: 537 },
    { ar: 'أَن', tr: 'an', m: 'that, to', pos: 'little word', root: null, n: 535,
      ex: { ref: 'ʿAbasa 80:2', w: ['أَن', 'جَآءَهُ', 'ٱلْأَعْمَىٰ'], i: 0, en: 'Because the blind man came to him' } },
  ],
};
