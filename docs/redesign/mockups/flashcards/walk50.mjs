// Every step of mockups D and E, plus the real review and set pages they share, as one self-contained page.
// Needs a build and `astro preview` on PORT. usage: node walk50.mjs <PORT> <out.html>
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
const [port, out] = process.argv.slice(2), base = `http://localhost:${port}`;
const sets = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8')).sets.map(s => s.words.map(w => w.k));
const HOME = [
  ['First visit', 'Nobody has started yet. Start Set 1, or pick the set you were on with another device.', 'view=start'],
  ['After a few days', '8 words of Set 1 known. Stage 1 is the open stage.', 'view=day1'],
  ['Weeks later, in Set 13', '12 sets done. Both open at Stage 3, because that is where the learner is.', 'view=mid'],
  ['Looking into another stage', 'The learner taps Stage 5. In D it opens in the list and Stage 3 closes. In E the tiles change.', 'view=mid&stage=5'],
  ['Done for today', 'Nothing left to go over.', 'view=today'],
  ['All 50 sets done', '1,000 words known. Review goes on, so words are not forgotten.', 'view=all'],
];
const SIZES = [['desk', 1280, 860], ['phone', 390, 844]];
const b = await chromium.launch({ channel: 'chrome', headless: true });
const shot = async (page, full = true) => 'data:image/jpeg;base64,' + (await page.screenshot({ type: 'jpeg', quality: 78, fullPage: full })).toString('base64');
const errs = [], img = {};
const open = async (w, h) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message)); return p; };
for (const [size, w, h] of SIZES) {
  for (const [i, [, , q]] of HOME.entries()) for (const [k, f] of [['D', 'd50-stages'], ['E', 'e50-tiles']]) {
    const p = await open(w, h);
    await p.goto(pathToFileURL(`${import.meta.dirname}/${f}.html`).href + '?' + q);
    await p.addStyleTag({ content: '.mk{display:none!important}' }); await p.waitForTimeout(250);
    img[`${k}${i}${size}`] = await shot(p); await p.close();
  }
  // The real review: one pick-the-meaning card, then one turn-over card.
  const p = await open(w, h), now = Date.now(), cards = {};
  sets.slice(0, 12).flat().concat(sets[12]).forEach(k => { cards[k] = { box: 5, due: now + 9e8, seen: 1 }; });
  cards[sets[12][3]] = { box: 1, due: now - 2000, seen: 1 }; cards[sets[12][7]] = { box: 4, due: now - 1000, seen: 1 };
  await p.goto(base + '/flashcards/set-13/');
  const no = p.getByRole('button', { name: /decline|reject|no thanks|only necessary/i }); if (await no.count()) await no.first().click();
  await p.evaluate(v => localStorage.setItem('qg-flashcards', v), JSON.stringify({ v: 1, startedAt: now, myWords: {}, cards }));
  await p.evaluate(() => { document.querySelector('.crumb span:last-child').textContent = 'Stage 3'; });
  await p.waitForTimeout(300); img['set' + size] = await shot(p);
  await p.goto(base + '/flashcards/review/');
  const card = Object.fromEntries([13, 14].flatMap(n => JSON.parse(readFileSync(`public/data/flashcards/set-${n}.json`, 'utf8')).cards).map(c => [c.ar, c]));
  const step = {};
  for (let i = 0; i < 40; i++) {
    await p.waitForTimeout(400); if (await p.getByRole('heading', { name: 'Done for today' }).count()) break;
    await p.locator('.fc-face.front .fc-word').waitFor(); await p.waitForTimeout(500);
    const word = await p.locator('.fc-face.front .fc-word').textContent();
    if (await p.locator('.fc-opt').count()) {
      step.pick ??= await shot(p);
      await p.locator('.fc-opt', { has: p.getByText(card[word].gloss, { exact: true }) }).click(); await p.waitForTimeout(700);
      step.right ??= await shot(p);
      await p.getByRole('button', { name: /next|continue/i }).first().click();
    } else {
      step.turn ??= await shot(p);
      await p.getByRole('button', { name: /Turn over/ }).click(); await p.waitForTimeout(700);
      step.back ??= await shot(p);
      await p.getByRole('button', { name: /I knew it/ }).click();
    }
  }
  await p.getByRole('heading', { name: 'Done for today' }).waitFor(); await p.waitForTimeout(300); step.done = await shot(p);
  for (const [k, v] of Object.entries(step)) img[k + size] = v;
  await p.close();
}
await b.close();
const pic = (key, alt) => ['desk', 'phone'].map(s => `<img class="${s}" src="${img[key + s]}" alt="${alt}, ${s === 'desk' ? 'computer' : 'phone'}">`).join('');
const pair = i => `<div class="two"><figure><figcaption>D: a list that opens</figcaption>${pic('D' + i, 'D: ' + HOME[i][0])}</figure><figure><figcaption>E: one stage at a time</figcaption>${pic('E' + i, 'E: ' + HOME[i][0])}</figure></div>`;
const same = l => `<div class="two">${l.map(([k, t]) => `<figure><figcaption>${t}</figcaption>${pic(k, t)}</figure>`).join('')}</div>`;
const S = [
  [HOME[0], pair(0)],
  [['The review: pick the meaning', 'Same in D and E, and already live. A newer word has four choices.'], same([['pick', 'The question'], ['right', 'After a right answer']])],
  [['The review: turn the card over', 'Same in D and E. A word you know better: say the meaning yourself, then check.'], same([['turn', 'The front'], ['back', 'The back']])],
  [['End of a review', 'Same in D and E.'], same([['done', 'Done for today']])],
  ...[1, 2, 3].map(i => [HOME[i], pair(i)]),
  [['One set’s page', 'Same in D and E: tap Set 13 to see its 20 words.'], same([['set', 'Set 13']])],
  ...[4, 5].map(i => [HOME[i], pair(i)]),
];
writeFileSync(out, `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Flashcards for 50 sets: every step of D and E</title><style>
:root{color-scheme:light}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#0b1a20;background:#eef3f4}
header,section{max-width:1500px;margin:auto;padding:24px}h1{font-size:1.7rem;margin:0}h2{font-size:1.25rem;margin:0}p{margin:.3rem 0 0;max-width:70ch;color:#40545b}
.bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;padding:10px 24px;background:#fbfdfd;border-bottom:1px solid #c5d2d5}
.bar label{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:1.5px solid #8fa3a8;border-radius:10px;cursor:pointer}.bar label:has(:checked){background:#0b1a20;color:#fbfdfd}
.bar label:focus-within{outline:2px solid #00594a;outline-offset:2px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:14px;align-items:start}figure{margin:0}figcaption{font-weight:600;margin-bottom:6px}
img{display:block;width:100%;border:1px solid #c5d2d5;border-radius:10px;box-sizing:border-box}.phone{display:none;max-width:390px}
body:has(#ph:checked) .desk{display:none}body:has(#ph:checked) .phone{display:block}
body:has(#ph:checked) .two{grid-template-columns:repeat(2,minmax(0,390px));gap:32px}
section{border-top:1px solid #c5d2d5}@media(max-width:560px){.two{gap:10px}header,section{padding:16px}}
</style></head><body><header><h1>Every step of D and E</h1><p>The learner is a sample. In steps marked “same in D and E” nothing differs between the two.</p></header>
<div class="bar" role="radiogroup" aria-label="Screen size"><label><input type="radio" name="s" id="de" checked>Computer</label><label><input type="radio" name="s" id="ph">Phone</label></div>
${S.map(([[t, d], h], i) => `<section><h2>${i + 1}. ${t}</h2><p>${d}</p>${h}</section>`).join('\n')}</body></html>`);
console.log('steps', S.length, 'images', Object.keys(img).length, 'page errors', errs);
