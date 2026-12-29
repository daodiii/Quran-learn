// Every screen of flow.html on one self-contained page (computer and phone), and the layout checks.
// Card screens are shot at the size of the screen, not the whole page, so the fixed bottom bar sits where a learner sees it.
// usage (repo root): node docs/redesign/mockups/flashcards/flow-walk.mjs <out.html> [chromium executable]
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { chromium } from 'playwright';
const [out, exe] = process.argv.slice(2);
const URL_OF = v => pathToFileURL(`${import.meta.dirname}/flow.html`).href + '?view=' + v;
// whole: also shot as a whole page. page: only shot as a whole page (no fixed parts).
const VIEWS = { 'home-first': '', 'home1-due': 'page', 'home2-due': 'page', 'home-left': 'page', 'home-done': 'page', set: 'page',
  meet1: 'whole', 'meet1-5': '', meet2: '', ask: '', right: 'whole', ask2: '', wrong: '', again: '', twin: '', flip: '', back: 'whole', notyet: '', long: 'whole', end: 'page',
  'fit-word': '', 'fit-twin': '', 'fit-verb': '',
  'v-home': '', 'v-set': 'page', 'v-meet': 'whole', 'v-ask': '', 'v-back': 'whole' };
// 390×844 is a whole iPhone screen; 390×660 is about what Safari shows with its bars up; 360×640 is a small Android phone;
// 375×548 is about what Safari shows on the smallest iPhone still sold (SE).
const SIZES = [['desk', 1440, 900, true], ['phone', 390, 844, true], ['p660', 390, 660, false], ['p640', 360, 640, false], ['p548', 375, 548, false]];
const MUST_FIT = ['ask', 'ask2', 'again', 'notyet', 'twin', 'flip', 'v-ask', 'meet2', 'fit-word', 'fit-twin', 'fit-verb'];
const SAME_PLACE = ['meet1', 'meet1-5', 'right', 'wrong', 'flip', 'back'], place = {};   // cards that fit the card area: the button must not move   // the answers, or the next step, must be on the first screen
const img = {}, bad = [], fits = [];
const b = await chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : {}) });
let n = 0;
for (const [size, width, height, keep] of SIZES) for (const [v, kind] of Object.entries(VIEWS)) {
  const p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', e => bad.push(`${size} ${v}: ${e.message}`));
  await p.goto(URL_OF(v)); await p.addStyleTag({ content: '.mk{display:none!important}' });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    scrollTo(500, 0); const side = scrollX; scrollTo(0, 0);
    const box = e => e && e.getBoundingClientRect(), main = document.querySelector('main');
    const small = [...document.querySelectorAll('main a,main button,main summary,main select')].filter(e => { const x = box(e); return x.width && x.height < 43.5 && !e.closest('p') && !e.closest('dd') && !e.closest('dt') && !e.closest('li small'); }).map(e => e.textContent.trim().slice(0, 25));
    // A coloured word must be as wide as the same word in one piece: if the letters stop joining, it grows.
    const loose = [...document.querySelectorAll('.fc-word,.fc-vtop>.ar,.fc-words .ar')].map(e => { const c = document.createElement('span'); c.className = 'ar'; c.lang = 'ar'; const s = getComputedStyle(e.querySelector('.fc-apart') ?? e); c.style.cssText = `position:absolute;white-space:nowrap;font-family:${s.fontFamily};font-size:${s.fontSize};font-weight:${s.fontWeight};font-feature-settings:${s.fontFeatureSettings}`; c.textContent = e.textContent; e.parentNode.append(c); const w = c.getBoundingClientRect().width; c.remove(); const g = document.createRange(); g.selectNodeContents(e); return [e.textContent, +(g.getBoundingClientRect().width / w).toFixed(2)]; }).filter(x => Math.abs(x[1] - 1) > .06);
    const opts = [...document.querySelectorAll('.fc-opt')], bar = box(document.querySelector('.sv-bar')), cookie = box(document.querySelector('.mk-cookie')), start = box(document.querySelector('.fc-today .fc-btn'));
    const last = opts.length ? Math.round(box(opts.at(-1)).bottom) : null, next = box(document.querySelector('.sv-bar .fc-btn'));
    return { side, small, loose, undef: /undefined|NaN/.test(main.innerText), text: main.innerText.length,
      fit: { answersEnd: last, barTop: bar && Math.round(bar.top), nextEnd: next && Math.round(next.bottom), word: Math.round(box(document.querySelector('.fc-word'))?.bottom ?? 0), page: document.documentElement.scrollHeight, screen: innerHeight },
      cookie: cookie && start ? { start: [Math.round(start.top), Math.round(start.bottom)], notice: Math.round(cookie.top), covered: start.bottom > cookie.top && start.left < cookie.right } : null };
  });
  n++;
  const f = r.fit, end = Math.max(f.answersEnd ?? 0, f.nextEnd ?? 0);
  if (r.side || r.small.length || r.loose.length || r.undef || r.text < 60) bad.push(`${size} ${v}: ${JSON.stringify({ side: r.side, small: r.small, loose: r.loose, undef: r.undef, text: r.text })}`);
  if (MUST_FIT.includes(v)) { fits.push(`${size} ${v}: last answer or button ends at ${end} of ${f.screen}`); if (end > f.screen) bad.push(`${size} ${v}: does not fit, ends at ${end} of ${f.screen}`); }
  if (f.answersEnd && f.barTop && f.answersEnd > f.barTop) bad.push(`${size} ${v}: the bar covers an answer`);
  if (f.nextEnd && (size === 'desk' || size === 'phone')) { fits.push(`${size} ${v}: button ends at ${f.nextEnd} of ${f.screen}`); if (SAME_PLACE.includes(v)) (place[size] ??= new Set()).add(f.nextEnd); }
  if (r.cookie) { fits.push(`${size} ${v}: Start at ${r.cookie.start.join('-')}, cookie notice from ${r.cookie.notice}`); if (r.cookie.covered) bad.push(`${size} ${v}: the cookie notice covers Start`); }
  const shot = async (full) => (await p.screenshot({ type: 'jpeg', quality: 78, fullPage: full }));
  const first = await shot(kind === 'page');
  if (keep) { img[v + size] = first.toString('base64'); if (kind === 'whole') { await p.addStyleTag({ content: '.sv-bar{position:static!important;border:0!important;padding-inline:0!important}.study .fc{padding-bottom:20px!important}' }); img[v + size + 'all'] = (await shot(true)).toString('base64'); } }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out.replace(/\.html$/, `-${size}-${v}.jpg`), first);
  if (keep && kind === 'whole') writeFileSync(out.replace(/\.html$/, `-${size}-${v}-all.jpg`), Buffer.from(img[v + size + 'all'], 'base64'));
  await p.close();
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]);
for (const [size, set] of Object.entries(place)) if (set.size > 1) bad.push(`${size}: the button moves between cards: ${[...set].join(', ')}`);
console.log(n, 'screens checked'); fits.forEach(x => console.log(' ', x));
console.log('problems', bad.length); bad.forEach(x => console.log(' ', x));

const fig = (v, cap, all) => `<figure><figcaption>${cap}</figcaption>${['desk', 'phone'].map(s => `<img class="${s}" loading="lazy" src="data:image/jpeg;base64,${img[v + s + (all ? 'all' : '')]}" alt="${cap}, ${s === 'desk' ? 'computer' : 'phone'}">`).join('')}</figure>`;
const SAME = 'Same in every version.';
const STEPS = [
  ['First visit', `${SAME} The Start block comes first and is shorter, and “Start at” moves behind one line, so the Start button is clear of the cookie notice on a phone.`, [['home-first', 'First visit']]],
  ['Coming back, with words due', 'Choice 1 of 2: what comes first. In Home 1 the “Today” block is first. In Home 2 the Quran bar is first, as it is now. Both add the week ahead, and a striped part of the bar for words you are still learning.', [['home1-due', 'Home 1: Today first'], ['home2-due', 'Home 2: the Quran bar first']]],
  ['Home on other days', `${SAME} Shown in the Home 1 order. Left: you stopped a review before its end. Right: everything is done.`, [['home-left', 'A review left unfinished'], ['home-done', 'Nothing due']]],
  ['A set page', `${SAME} One new line says the 20 words come in four groups of five.`, [['set', 'Set 1']]],
  ['Meeting new words', 'Choice 2 of 2. Meet 1 shows one word per screen with its verse, five in a row, then the questions. Meet 2 shows the five on one page, and each verse comes after its question.', [['meet1', 'Meet 1: one word per screen'], ['meet2', 'Meet 2: five on one page']]],
  ['Meet 1, the fifth word', 'Only if you pick Meet 1. After the fifth word the button starts the questions.', [['meet1-5', 'Meet 1: the fifth word']]],
  ['The question', `${SAME} No site banner or menu, and all four answers on the first screen. The count at the top says how many words are left, not “1 of 10”, because a missed word comes back.`, [['ask', 'Pick the meaning']]],
  ['After an answer', `${SAME} The card’s back takes the place of the four answers, so the meaning is on screen without scrolling. The four answers with the right one marked are no longer shown; the line at the top says what you picked. The Arabic word stays beside its meaning. On a phone “Next card” is fixed at the bottom of the screen. On a computer it sits at the bottom of the card area, in the same place for every card that fits. After a wrong answer one line says the word comes back.`, [['right', 'Right'], ['wrong', 'Wrong']]],
  ['A word with a long verse', `${SAME} The note, the verse word by word, Listen, root, count and lessons are all still on the card.`, [['long', 'A long verse']]],
  ['The missed word comes back', `${SAME} Left: the word the first time, answered wrong in step 8. Right: the same word a few cards later, in the same sitting, with the answers in a new order. Right this time: it is due tomorrow. The count at the top only goes down when a word is right.`, [['ask2', 'The first time'], ['again', 'A few cards later']]],
  ['A look-alike word', `${SAME} Two words that are written the same: the verse is on the front, as it is now.`, [['twin', 'The verse decides']]],
  ['A word you know better', `${SAME} Tap the card or the button to turn it. “Not yet” and “I knew it” take the place of “Turn over”. After “Not yet” the word comes back a few cards later as a question with four answers.`, [['flip', 'The front'], ['back', 'Turned over'], ['notyet', 'After “Not yet”: it comes back']]],
  ['The end of a sitting', `${SAME} It lists the words that needed a second try, shows what comes next, and gives one next step.`, [['end', 'Done for today']]],
  ['Verbs: first visit and a set', `${SAME} The Start button is clear of the cookie notice here too. The set page gets a key for the solid and dotted lines.`, [['v-home', 'Verbs, first visit'], ['v-set', 'Verb Set 1']]],
  ['Verbs: meet a form, then the question', `${SAME} A new form shows how it is built before you are asked. Five new forms a day, so one group.`, [['v-meet', 'Meet a form'], ['v-ask', 'The question']]],
  ['Verbs: after an answer', `${SAME} The back is shorter: “Other forms of this verb” opens with one tap.`, [['v-back', 'First screen'], ['v-back', 'Scrolled: the whole card', true]]],
];
writeFileSync(out, `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Flashcards: a sitting from start to end</title><style>
:root{color-scheme:light}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#0b1a20;background:#eef3f4}
header,section{max-width:1500px;margin:auto;padding:24px}h1{font-size:1.7rem;margin:0}h2{font-size:1.25rem;margin:0}p,li{max-width:75ch;color:#40545b}p{margin:.3rem 0 0}ul{margin:.5rem 0 0;padding-left:1.2rem}
.bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;padding:10px 24px;background:#fbfdfd;border-bottom:1px solid #c5d2d5}
.bar label{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:1.5px solid #8fa3a8;border-radius:10px;cursor:pointer}.bar label:has(:checked){background:#0b1a20;color:#fbfdfd}
.bar label:focus-within{outline:2px solid #00594a;outline-offset:2px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:14px;align-items:start}figure{margin:0}figcaption{font-weight:600;margin-bottom:6px}
img{display:block;width:100%;border:1px solid #c5d2d5;border-radius:10px;box-sizing:border-box}.phone{display:none;max-width:390px}
body:has(#ph:checked) .desk{display:none}body:has(#ph:checked) .phone{display:block}body:has(#ph:checked) .two{grid-template-columns:repeat(2,minmax(0,390px));gap:32px}
section{border-top:1px solid #c5d2d5}@media(max-width:560px){.two{gap:10px}header,section{padding:16px}}
</style></head><body><header><h1>Flashcards: a sitting from start to end</h1>
<p>Changes 1 to 5 from the review, drawn as one flow. You have two choices to make: the home page (step 2) and how new words are met (step 5). Every other screen is the same whichever you pick.</p>
<p>The Arabic, meanings, counts, verses and wrong answers are the site’s own. The learner and the numbers for the week ahead are a sample. Card screens are shown at the size of the screen, so you see what a learner sees before scrolling.</p></header>
<div class="bar" role="radiogroup" aria-label="Screen size"><label><input type="radio" name="s" id="de" checked>Computer</label><label><input type="radio" name="s" id="ph">Phone</label></div>
${STEPS.map(([t, d, l], i) => `<section><h2>${i + 1}. ${t}</h2><p>${d}</p><div class="two">${l.map(x => fig(...x)).join('')}</div></section>`).join('\n')}</body></html>`);
process.exit(0);
