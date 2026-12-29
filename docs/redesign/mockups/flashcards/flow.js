// A flashcard sitting from start to end, every screen: flow.html?view=<name>. The names are in VIEWS below.
// Cards, meanings, counts, ayahs and wrong choices are real (flow-data.js). The learner and the week ahead are a sample.
(() => {
const VIEWS = [
  ['Home', ['home-first', 'First visit'], ['home1-due', 'Home 1, words due'], ['home2-due', 'Home 2, words due'], ['home-left', 'Left unfinished'], ['home-done', 'Nothing due'], ['set', 'A set page']],
  ['New words', ['meet1', 'Meet 1: one per screen'], ['meet1-5', 'Meet 1: the fifth'], ['meet2', 'Meet 2: five on a page']],
  ['Cards', ['ask', 'Question'], ['right', 'Right'], ['ask2', 'Next question'], ['wrong', 'Wrong'], ['again', 'It comes back'], ['twin', 'Look-alike'], ['flip', 'Turn over'], ['back', 'Turned'], ['notyet', 'After Not yet'], ['long', 'A long verse'], ['end', 'End']],
  ['Longest answers', ['fit-word', 'Word'], ['fit-twin', 'Look-alike'], ['fit-verb', 'Verb']],
  ['Verbs', ['v-home', 'Verbs, first visit'], ['v-set', 'Verb set'], ['v-meet', 'Meet a form'], ['v-ask', 'Question'], ['v-back', 'After an answer']],
];
const view = new URLSearchParams(location.search).get('view') || 'home1-due';
const body = document.body, main = document.querySelector('main'), site = document.getElementById('site');
const C = FLOW.cards, V = FLOW.verbs, fmt = n => n.toLocaleString('en-US');
const svg = (d, fill) => `<svg viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="${fill ? 'none' : 'currentColor'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const TICK = svg('M5 12.5l4.5 4.5L19 7.5'), CROSS = svg('M6.5 6.5l11 11M17.5 6.5l-11 11'), PLAY = svg('M8 5v14l11-7z', true), BACK = svg('M15 5l-7 7 7 7');
const ar = (t, cls = '', tag = 'span') => `<${tag} class="ar ${cls}" lang="ar" dir="rtl">${t}</${tag}>`;

document.querySelector('.mk').innerHTML = VIEWS.map(([g, ...l]) => `<b>${g}:</b>` + l.map(([v, t]) => `<a href="?view=${v}" ${v === view ? 'aria-current="page"' : ''}>${t}</a>`).join('')).join('');

// ---------- shared pieces of a card ----------
function ayah(a, front) {
  const words = a.words.map((w, i) => {
    const word = i === a.at - a.from ? `<mark class="fc-hit">${w}</mark>` : w;
    return front ? word : `<span><span>${word}</span><small lang="en" dir="ltr">${a.en[i]}</small></span>`;
  }).join(' ');
  const text = `${a.from > 0 ? '… ' : ''}${words}${a.to < a.len ? ' …' : ''}`;
  if (front) return `<figure class="fc-ayah"><p class="fc-ayah-ar" lang="ar" dir="rtl">${text}</p><figcaption><span>Quran ${a.ref}</span></figcaption></figure>`;
  return `<figure class="fc-ayah"><p class="fc-ayah-ar fc-wbw" lang="ar" dir="rtl">${text}</p><figcaption><span>Quran ${a.ref}, word by word</span><button type="button" class="fc-play">${PLAY}<span>Listen</span></button></figcaption></figure>`;
}
function facts(c, label, count) {
  const l = c.lessons;
  return `<dl class="fc-facts">${c.root ? `<div><dt>Root</dt><dd><a href="#">${ar(c.root, 'fc-root')}</a></dd></div>` : ''}<div><dt>${label}</dt><dd>${count}</dd></div>${l.titles.length ? `<div><dt>In lessons</dt><dd>${l.titles.map(t => `<a href="#">${t}</a>`).join(', ')}${l.more ? ` and ${l.more} more` : ''}</dd></div>` : ''}</dl>`;
}
const res = (ok, picked) => ok ? `<p class="fc-res ok">${TICK}Correct</p>` : `<p class="fc-res no">${CROSS}Not quite. You picked “${picked}”.</p>`;
const kindLine = c => `<p class="fc-det-tr"><i>${c.tr}</i>${c.kind ? ` · ${c.kind}` : ''}</p>`;
// The back of a word card. New: the Arabic word stays beside its meaning.
const wordBack = (c, top = '', word = true) => `<div class="fc-det">${top}
  <div class="fc-vtop"><div><p class="fc-det-m">${c.gloss}</p>${kindLine(c)}</div>${word ? ar(c.ar) : ''}</div>
  ${c.more ? `<p class="fc-det-note">${c.more}</p>` : ''}${ayah(c.ayah)}${facts(c, 'In the Quran', `${fmt(c.count)} times`)}</div>`;
const opts = (list, label) => `<div class="fc-opts" role="group" aria-label="${label}">${list.map((o, i) => `<button type="button" class="fc-opt"><span class="fc-ol">${i + 1}</span><span class="fc-ot">${o.text}</span></button>`).join('')}</div>`;
const face = (inner, cls = '') => `<div class="fc-face sv-face ${cls}">${inner}</div>`;
const NEXT = `<button type="button" class="fc-btn primary">Next card <kbd>Space</kbd></button>`;

/** The study view: a way out, how much is left, the card, and one bar at the bottom for the next step. */
function study({ up = 'Flashcards', left, done, card, bar = '' }) {
  body.classList.add('study');
  main.innerHTML = `<div class="sv"><div class="sv-top"><a href="?view=home1-due">${BACK}${up}</a><span>${left}</span></div>
    <div class="fc-prog" aria-hidden="true"><i style="--p:${done}%"></i></div>${card}</div>${bar ? `<div class="sv-bar"><div>${bar}</div></div>` : ''}`;
}

// ---------- the word cards ----------
const front = (c, label, extra = '', cls = 'sv-ask') => face(`<div class="sv-front"><span class="fc-kind ${label[1]}">${label[0]}</span>${ar(c.ar, 'fc-word', 'p')}${extra}</div>`, cls);
const cards = {
  // Day 1: ten new words, in two groups of five.
  meet1: (n = 1) => { const c = C[n - 1]; study({ left: '10 words to go', done: 0, bar: `<button type="button" class="fc-btn primary">${n < 5 ? 'Next word' : 'Start the questions'} <kbd>Space</kbd></button>`,
    card: face(`<div class="sv-meet"><div class="sv-front"><span class="fc-kind new">New word · ${n} of 5</span>${ar(c.ar, 'fc-word', 'p')}</div>${wordBack(c, '', false)}</div>`) }); },
  'meet1-5': () => cards.meet1(5),
  meet2: () => study({ left: '10 words to go', done: 0, bar: `<button type="button" class="fc-btn primary">Start the questions <kbd>Space</kbd></button>`,
    card: `<div class="sv-five"><span class="fc-kind new">New words · 1 to 5 of 10</span><h1>Five new words</h1><p>Read them. Then you are asked about each one, and you see its verse.</p>
      <ul class="sv-list">${C.slice(0, 5).map(c => `<li>${ar(c.ar)}<b>${c.gloss}</b><small><i>${c.tr}</i>${c.kind ? ` · ${c.kind}` : ''}</small>${c.more ? `<span class="n">${c.more}</span>` : ''}</li>`).join('')}</ul></div>` }),
  ask: () => study({ left: '10 words to go', done: 0, card: front(C[0], ['Pick the meaning', 'choice']) + opts(C[0].options, 'Pick the meaning') }),
  right: () => study({ left: '9 words to go', done: 10, bar: NEXT, card: face(wordBack(C[0], res(true))) }),
  wrong: () => study({ left: '9 words to go', done: 10, bar: `<p class="sv-hint">This word comes back in a moment.</p>${NEXT}`, card: face(wordBack(C[2], res(false, C[2].options.find(o => !o.right).text))) }),
  ask2: () => study({ left: '9 words to go', done: 10, card: front(C[2], ['Pick the meaning', 'choice']) + opts(C[2].options, 'Pick the meaning') }),
  notyet: () => study({ left: '11 words to go', done: 54, card: front(C[14], ['Again · pick the meaning', 'choice']) + opts(C[14].again, 'Pick the meaning') }),
  'fit-word': () => study({ left: `Set ${FLOW.longWord.set}`, done: 30, card: front(FLOW.longWord, ['Pick the meaning', 'choice'], FLOW.longWord.twin ? ayah(FLOW.longWord.ayah, true) : '') + opts(FLOW.longWord.options, 'Pick the meaning') }),
  'fit-twin': () => study({ left: `Set ${FLOW.longTwin.set}`, done: 30, card: front(FLOW.longTwin, ['Pick the meaning', 'choice'], ayah(FLOW.longTwin.ayah, true)) + opts(FLOW.longTwin.options, 'Pick the meaning') }),
  again: () => study({ left: '6 words to go', done: 40, card: front(C[2], ['Again · pick the meaning', 'choice']) + opts(C[2].again, 'Pick the meaning') }),
  twin: () => study({ left: '5 words to go', done: 50, card: front(C[5], ['Pick the meaning', 'choice'], ayah(C[5].ayah, true)) + opts(C[5].options, 'Pick the meaning') }),
  long: () => study({ left: '2 words to go', done: 80, bar: NEXT, card: face(wordBack(C[18], res(true))) }),
  // A later day: a word the learner knows better.
  flip: () => study({ left: '14 words to go', done: 42, bar: `<button type="button" class="fc-btn primary">Turn over <kbd>Space</kbd></button>`,
    card: front(C[14], ['Do you know it?', 'flip'], `<p class="sv-tap">Say the meaning to yourself, then tap the card.</p>`, 'sv-ask turn') }),
  back: () => study({ left: '14 words to go', done: 42, bar: `<div class="fc-judge"><button type="button" class="fc-btn">Not yet <kbd>J</kbd></button><button type="button" class="fc-btn primary">I knew it <kbd>K</kbd></button></div>`, card: face(wordBack(C[14])) }),
  end: () => {
    body.classList.add('study');
    const again = [C[13], C[17], C[19]];
    main.innerHTML = `<div class="fc-done sv-end"><h1 class="h1">Done for today</h1>
      <p>You went over 24 words: 14 from before and 10 new. 21 moved up. 3 needed a second try and were right in the end.</p>
      <section><h2>The 3 that needed a second try</h2><ul class="sv-list">${again.map(c => `<li>${ar(c.ar)}<b>${c.gloss}</b><small><i>${c.tr}</i></small></li>`).join('')}</ul></section>
      ${week('after')}
      <p>You know <b>12 words</b>, about <b>${known()}%</b> of the Quran’s words. 28 more are being learned. A word counts as known after three right answers spread over four days.</p>
      <p>A lesson that uses today’s words: <a href="#">${C[14].lessons.titles[0]}</a></p>
      <div class="fc-acts"><a class="fc-btn primary" href="?view=home-done">Back to Flashcards</a><a class="fc-btn" href="?view=set">Look at Set 3</a></div></div>`;
  },
};

// ---------- home ----------
const known = () => (100 * C.slice(0, 12).reduce((t, c) => t + c.count, 0) / FLOW.total).toFixed(1);
const all = FLOW.all.toFixed(1), share = (counts) => 100 * counts.reduce((t, n) => t + n, 0) / FLOW.total;
const COUNTS = C.map(c => c.count);
/** The week ahead. `when`: due (today has 14), left (today has 4), done or after (today is finished). */
function week(when) {
  const days = ['Today', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], n = [when === 'left' ? 6 : 14, 16, 6, 12, 0, 9, 11], over = when === 'done' || when === 'after';
  return `<section class="fc-week" aria-labelledby="week-h"><h2 id="week-h">${when === 'after' ? 'What comes next' : 'The week ahead'}</h2><p>Words that come back for review each day. New words come after them.</p>
    <ol>${days.map((d, i) => `<li class="${i ? '' : 'today'} ${n[i] ? '' : 'none'} ${!i && over ? 'ok' : ''}"><small>${d}</small><b>${!i && over ? `${TICK}<span class="vh">done</span>` : n[i]}</b></li>`).join('')}</ol></section>`;
}
function home(v, state) {
  const first = state === 'first', learning = state === 'done' ? 28 : 18, stage1 = FLOW.stages[0].share;
  // The bar is all the words of the Quran, so each part is as wide as its share of them.
  const k = share(COUNTS.slice(0, 12)) / stage1 * 100, l = share([...COUNTS.slice(12), ...FLOW.set2.slice(0, learning - 8)]) / stage1 * 100;
  const sw = `<nav class="fc-switch" aria-label="Flashcard decks"><a href="#" aria-current="page">Words</a><a href="?view=v-home">Verbs</a></nav>`;
  const head = `${sw}<h1 class="h1">Flashcards</h1><p class="dek">1,000 words make up ${all}% of the Quran’s words. Learn them 20 at a time, most common first.</p>`;
  const startAt = `<details class="fc-dev"><summary>Used flashcards on another device?</summary><form class="fc-start"><label for="start-set">Start at</label><select id="start-set"><option>Set 1</option><option>Set 2</option></select><button class="fc-btn" type="button">Start</button><p class="fc-start-help">Pick the set you were on. The sets before it go into light review.</p></form></details>`;
  const today = {
    first: `<h2>Start with Set 1</h2><p>10 new words, about 5 minutes.</p><a class="fc-btn" href="?view=meet1">Start Set 1</a><p class="fc-quiet">You meet the words five at a time, then you are asked about them. No account needed. Your progress stays on this device.</p>${startAt}`,
    due: `<h2>14 words due today</h2><p>14 words to go over, then 10 new words from Set 2. About 10 minutes.</p><a class="fc-btn" href="?view=flip">Start review</a>`,
    left: `<h2>6 words left for today</h2><p>You stopped before the end: 4 are not answered yet and 2 you missed. About 2 minutes.</p><a class="fc-btn" href="?view=again">Finish today’s review</a>`,
    done: `<h2>Done for today</h2><p>Nothing is due. Your next review is tomorrow: 16 words.</p><a class="fc-btn quiet" href="?view=set">Look at Set 3</a>`,
  }[state];
  const line = first ? `Set 1 alone is <b>${FLOW.shares[0]}% of the Quran’s words</b>.` : `You know <b>12 words</b>, about <b>${known()}%</b> of the Quran’s words. <span>${learning} more are being learned.</span>`;
  const strip = FLOW.stages.map(s => `<div class="${s.n === 1 ? 'now' : 'next'}${!first && s.n === 1 ? ' part' : ''}" style="width:${s.share}%;${!first && s.n === 1 ? `--k:${k.toFixed(1)}%;--l:${l.toFixed(1)}%` : ''}">${!first && s.n === 1 ? '<b class="lr"></b>' : ''}<span>Stage ${s.n}<em> · ${s.share.toFixed(1)}%</em></span></div>`).join('');
  const legend = `<p class="fc-legend"><span><i style="background:var(--accent)"></i>Known</span>${first ? '' : '<span><i class="lr"></i>Learning</span>'}<span><i style="background:var(--amber-tint);border:1px solid var(--accent-2)"></i>Stage you are in</span><span><i style="background:var(--teal-tint)"></i>Still to learn</span><span><i style="background:repeating-linear-gradient(135deg,var(--soft) 0 3px,var(--surface) 3px 6px);border:1px solid var(--line-2)"></i>Rarer words, not in the sets</span></p>`;
  const bar = `<section class="fc-meter"><div class="fc-meter-k"><p>${line}</p><small>Bar = all ${fmt(FLOW.total)} words of the Quran</small></div>
    <div class="fc-strip" role="img" aria-label="Six stages">${strip}</div><div class="fc-axis" aria-hidden="true" style="--at:${all}%"><span>0%</span><span class="mid">All ${FLOW.setCount} sets: ${all}%</span></div>${legend}</section>`;
  const tile = (n, cls, k, text, cur) => `<li><a href="?view=set" class="${cls}" ${cur ? 'aria-current="step"' : ''} style="--k:${k}%"><b>Set ${n}</b><i></i><small>${text}</small></a></li>`;
  const tiles = first ? [1, 2, 3, 4, 5].map(n => tile(n, 'next', 0, 'Not started')).join('')
    : tile(1, 'now', 60, '12 of 20 known') + tile(2, 'now', 0, 'Started', true) + [3, 4, 5].map(n => tile(n, 'next', 0, 'Not started')).join('');
  const stages = `<section class="fc-stages"><div class="fc-tabs" role="tablist" aria-label="Stages">${FLOW.stages.map(s => `<button type="button" role="tab" aria-selected="${s.n === 1}"><b>Stage ${s.n}</b><small>${s.n === 1 && !first ? 12 : 0} / ${s.words}</small></button>`).join('')}</div>
    <div class="fc-stage on"><h3>Sets 1 to 5</h3><p>${FLOW.stages[0].share.toFixed(1)}% of the Quran’s words, more than half.</p><ul class="fc-tiles">${tiles}</ul></div></section>`;
  const block = `<section class="fc-today">${today}</section>${first ? '' : week(state)}`;
  body.classList.add(`home${v}`);
  main.innerHTML = v === 1 ? head + block + bar + stages : head + bar + block + stages;
  if (first) body.insertAdjacentHTML('beforeend', COOKIE);
}
const COOKIE = `<div class="mk-cookie"><p>Analytics cookies only if you accept<span>, to see how the site is used and keep improving the lessons</span>. No ads, ever. <u>Privacy policy</u></p><div><i>ACCEPT</i><i>DECLINE</i></div></div>`;
const homes = {
  'home-first': () => home(1, 'first'), 'home1-due': () => home(1, 'due'), 'home2-due': () => home(2, 'due'),
  'home-left': () => home(1, 'left'), 'home-done': () => home(1, 'done'),
  set: () => {
    const total = C.reduce((t, c) => t + c.count, 0);
    main.innerHTML = `<p class="crumb"><a href="?view=home1-due">Flashcards</a><span aria-hidden="true">/</span><span>Stage 1</span></p><h1 class="h1">Set 1</h1>
      <p class="dek">${C.length} words that appear ${fmt(total)} times in the Quran: ${FLOW.shares[0]}% of all its words.</p>
      <p class="fc-go"><a class="fc-btn primary" href="?view=meet1">Start this set</a></p><p class="fc-groups">You meet the 20 words in four groups of five.</p>
      <ul class="fc-words">${C.map(c => `<li>${ar(c.ar)}<b>${c.gloss}</b><small><i>${c.tr}</i> · ${fmt(c.count)} times</small></li>`).join('')}</ul>
      <nav class="fc-setnav" aria-label="Other sets"><a class="fc-btn" href="#">All sets</a><a class="fc-btn" href="#">Set 2 →</a></nav>`;
  },
};

// ---------- verbs ----------
const vWord = (c, cls = '', tag = 'span') => `<${tag} class="ar ${cls}" lang="ar" dir="rtl">${c.html}</${tag}>`;
const built = c => `<section><h3>How it is built</h3><ul class="fc-built" dir="rtl">${c.built.map(p => `<li>${ar(p.ar, `p-${p.role}`)}<small lang="en" dir="ltr">${p.en}</small></li>`).join('')}</ul>${c.note ? `<p class="fc-note">${c.note.replace(/([\u0600-\u06FF]+)/g, '<bdi class="ar" lang="ar">$1</bdi>')}</p>` : ''}</section>`;
const WHEN = [['Past', 'PERF'], ['Present, and what will be', 'IMPF'], ['Command', 'IMPV'], ['Done to someone', 'PASS']];
const family = c => `<details class="sv-more"><summary>Other forms of this verb <small>${c.family.length - 1} more</small></summary><table class="fc-fam">${WHEN.map(([t, w]) => {
  const rows = c.family.filter(r => r.when === w);
  return rows.length ? `<tbody><tr><th colspan="3" scope="rowgroup">${t}</th></tr>${rows.map(r => `<tr ${r.me ? 'class="me"' : ''}><td>${r.en}</td><td>${fmt(r.count)}×</td><td>${ar(r.ar, r.apart ? 'fc-apart' : '')}</td></tr>`).join('')}</tbody>` : '';
}).join('')}</table><p class="fc-note">These ${c.family.length} make up most of its ${fmt(c.verbCount)} uses. It has ${c.forms} forms in all.</p></details>`;
const verbBack = (c, top = '') => `<div class="fc-det fc-vdet">${top}<div class="fc-vtop"><div><p class="fc-det-m">${c.en}</p><p class="fc-det-tr"><i>${c.tr}</i> · ${fmt(c.count)} times in the Quran</p></div>${vWord(c)}</div>
  ${built(c)}${ayah(c.ayah)}${family(c)}${facts(c, 'The verb in the Quran', `${fmt(c.verbCount)} times`)}</div>`;
const say = V.find(c => c.en === 'they say'), said = V.find(c => c.en === 'they said');
const verbs = {
  'v-home': () => {
    main.innerHTML = `<nav class="fc-switch" aria-label="Flashcard decks"><a href="?view=home1-due">Words</a><a href="#" aria-current="page">Verbs</a></nav><h1 class="h1">Verbs</h1>
      <p class="dek">Who is doing it, and when? One verb has many forms in the Quran. Learn to read the 200 most common, 20 at a time.</p>
      <section class="fc-today"><h2>Start with Set 1</h2><p>5 new forms, about 3 minutes.</p><a class="fc-btn" href="?view=v-meet">Start Set 1</a><p class="fc-quiet">You meet the forms, then you are asked about them. 5 new forms a day, from ${FLOW.verbsInSet} verbs you know from the word sets, such as “say” and “be”.</p>
      <details class="fc-dev"><summary>Used the verb cards on another device?</summary><form class="fc-start"><label for="vs">Start at</label><select id="vs"><option>Set 1</option></select><button class="fc-btn" type="button">Start</button><p class="fc-start-help">Pick the set you were on. The sets before it go into light review.</p></form></details></section>
      <p class="fc-lead">Good to start after <a href="#">word Set 4</a>. By then you have met every verb in verb Set 1.</p>
      <p class="mk-rest">Mockup note: the “Who and when” table and the ten sets follow here, as they are now.</p>`;
    body.insertAdjacentHTML('beforeend', COOKIE);
  },
  'v-set': () => {
    main.innerHTML = `<p class="crumb"><a href="#">Flashcards</a><span aria-hidden="true">/</span><a href="?view=v-home">Verbs</a></p><h1 class="h1">Verb Set 1</h1>
      <p class="dek">${V.length} forms that appear ${fmt(V.reduce((t, c) => t + c.count, 0))} times in the Quran: ${FLOW.verbShare}% of all its verbs.</p>
      <p class="fc-go"><a class="fc-btn primary" href="?view=v-meet">Start this set</a></p>
      <p class="fc-key"><span>${ar('<span class="p-front">يَـ</span>')}solid line: a front letter</span><span>${ar('<span class="p-end">ـونَ</span>')}dotted line: an ending</span></p>
      <ul class="fc-words">${V.map(c => `<li>${vWord(c)}<b>${c.en}</b><small><i>${c.tr}</i> · ${fmt(c.count)} times</small></li>`).join('')}</ul>
      <nav class="fc-setnav" aria-label="Other sets"><a class="fc-btn" href="#">All sets</a><a class="fc-btn" href="#">Set 2 →</a></nav>`;
  },
  'v-meet': () => study({ up: 'Verbs', left: '5 forms to go', done: 0, bar: `<button type="button" class="fc-btn primary">Next form <kbd>Space</kbd></button>`,
    card: face(`<div class="sv-meet"><div class="sv-front"><span class="fc-kind new">New form · 3 of 5</span>${vWord(said, 'fc-word', 'p')}</div>
      <div class="fc-det fc-vdet"><div><p class="fc-det-m">${said.en}</p><p class="fc-det-tr"><i>${said.tr}</i> · ${fmt(said.count)} times in the Quran</p></div>${built(said)}${ayah(said.ayah)}${family(said)}${facts(said, 'The verb in the Quran', `${fmt(said.verbCount)} times`)}</div></div>`) }),
  'v-ask': () => study({ up: 'Verbs', left: '5 forms to go', done: 0, card: face(`<div class="sv-front"><span class="fc-kind choice">Verbs · Set 1</span>${vWord(say, 'fc-word', 'p')}${ayah(say.ayah, true)}<p class="fc-q">Who is doing it, and when?</p></div>`, 'sv-ask') + opts(say.options, 'Pick who and when') }),
  'fit-verb': () => study({ up: 'Verbs', left: `Set ${FLOW.longVerb.set}`, done: 30, card: face(`<div class="sv-front"><span class="fc-kind choice">Verbs · Set ${FLOW.longVerb.set}</span>${vWord(FLOW.longVerb, 'fc-word', 'p')}${ayah(FLOW.longVerb.ayah, true)}<p class="fc-q">Who is doing it, and when?</p></div>`, 'sv-ask') + opts(FLOW.longVerb.options, 'Pick who and when') }),
  'v-back': () => study({ up: 'Verbs', left: '5 forms to go', done: 0, bar: `<p class="sv-hint">This form comes back in a moment.</p>${NEXT}`, card: face(verbBack(say, res(false, say.options.find(o => !o.right).text))) }),
};

const draw = { ...cards, ...homes, ...verbs }[view];
if (!cards[view] && !/^(v-(meet|ask|back)|fit-verb)$/.test(view)) {
  site.innerHTML = `<div class="mk-banner"><b>New: free books.</b> Every lesson, the 42 hadith and the resource guides, to download and read without internet, or to print.</div>
    <header class="mk-site"><b>Quranic Grammar</b><nav><span>Learn</span><span>Surahs</span><b>Flashcards</b><span>Resources</span><span>About</span></nav><span aria-hidden="true">☰</span></header>`;
}
draw();
})();
