// Every step of the verb deck mockups on one self-contained page, and the layout checks in three browsers.
// usage (repo root): node docs/redesign/mockups/flashcards/verb-walk.mjs <out.html> [browser cache dir] [folder of a newer playwright-core]
import { pathToFileURL } from 'node:url';
import { existsSync, writeFileSync } from 'node:fs';
const [out, cache, core] = process.argv.slice(2);
const { chromium, firefox, webkit } = await import(core ? pathToFileURL(core + '/index.mjs').href : 'playwright');
const URLS = v => pathToFileURL(`${import.meta.dirname}/verb-deck.html`).href + '?view=' + v;
const VIEWS = ['words', 'a-start', 'a-mid', 'b-start', 'b-mid', 'set', 'choice', 'right', 'wrong', 'flip', 'plain', 'missing', 'attached', 'twin', 'twin-back', 'done'];
const SIZES = [['desk', 1440, 900], ['phone', 390, 844]], img = {}, bad = [];
const BROWSERS = { chromium: [chromium, { channel: 'chrome' }], firefox: [firefox, cache ? { executablePath: `${cache}/firefox-1572/firefox/firefox.exe` } : {}], webkit: [webkit, cache ? { executablePath: `${cache}/webkit-2388/Playwright.exe` } : {}] };
for (const [name, [type, opt]] of Object.entries(BROWSERS)) {
  if (opt.executablePath && !existsSync(opt.executablePath)) { bad.push(`${name}: not installed`); continue; }
  const b = await type.launch({ ...opt, headless: true, timeout: 45000 }).catch(e => { bad.push(`${name}: ${e.message.split('\n')[0]}`); }); if (!b) continue;
  let n = 0;
  for (const [size, width, height] of SIZES) for (const v of VIEWS) {
    const p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', e => bad.push(`${name} ${v}: ${e.message}`));
    await p.goto(URLS(v)); await p.addStyleTag({ content: '.mk{display:none!important}.vd-next{position:static!important}' });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      scrollTo(500, 0); const side = scrollX; scrollTo(0, 0);
      const small = [...document.querySelectorAll('main a,main button')].filter(e => { const x = e.getBoundingClientRect(); return x.width && x.height < 43.5 && !e.closest('p') && !e.closest('dd') && !e.closest('dt'); }).map(e => e.textContent.trim().slice(0, 25));
      // A coloured word must be as wide as the same word in one piece: if the letters stop joining, it grows.
      const loose = [...document.querySelectorAll('.fc-word,.vd-top .ar,.fc-words .ar,.vd-map .ar')].map(e => { const c = document.createElement('span'); c.className = 'ar'; c.lang = 'ar'; const s = getComputedStyle(e); c.style.cssText = `position:absolute;white-space:nowrap;font:${s.font}`; c.textContent = e.textContent.replace(/\u200d/g, ''); e.parentNode.append(c); const w = c.getBoundingClientRect().width; c.remove(); const g = document.createRange(); g.selectNodeContents(e); return [e.textContent, g.getBoundingClientRect().width / w]; }).filter(x => Math.abs(x[1] - 1) > (/\u200d/.test(x[0]) ? .35 : .06));
      return { side, small, loose, text: document.querySelector('main').innerText.length, undef: /undefined|NaN/.test(document.querySelector('main').innerText) };
    });
    n++;
    if (r.side || r.small.length || r.loose.length || r.undef || r.text < 80) bad.push(`${name} ${size} ${v}: ${JSON.stringify(r)}`);
    const pic = await p.screenshot({ type: 'jpeg', quality: 80, fullPage: true });
    if (name === 'chromium') img[v + size] = pic.toString('base64');
    else if (['choice', 'set'].includes(v)) writeFileSync(out.replace(/\.html$/, `-${name}-${size}-${v}.jpg`), pic);
    if (name === 'chromium') writeFileSync(out.replace(/\.html$/, `-${size}-${v}.jpg`), pic);
    await p.close();
  }
  await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); console.log(name, n, 'screens checked');
}
console.log('problems', bad.length); bad.forEach(x => console.log(' ', x));
const fig = (v, cap) => `<figure><figcaption>${cap}</figcaption>${['desk', 'phone'].map(s => `<img class="${s}" src="data:image/jpeg;base64,${img[v + s]}" alt="${cap}, ${s === 'desk' ? 'computer' : 'phone'}">`).join('')}</figure>`;
const A = 'A: like the word page', B = 'B: who and when';
const STEPS = [
  ['First visit to Verbs', 'The two versions differ on this page only.', [['a-start', A], ['b-start', B]]],
  ['After a few weeks', 'A leads with the bar and the sets. B leads with a table that shows what each front letter and ending means, and fills in as you learn. The sets are below it.', [['a-mid', A], ['b-mid', B]]],
  ['The Words page', 'Same in A and B. The word page stays as it is and gets the Words | Verbs switch on top.', [['words', 'Words, with the switch']]],
  ['One set’s page', 'Same in A and B.', [['set', 'Verb Set 3']]],
  ['A new form: pick who and when', 'Same in A and B. The front letter has a solid line and the ending a dotted line. The ayah is in Arabic only.', [['choice', 'The question'], ['right', 'After a right answer']]],
  ['A wrong answer', 'Same in A and B.', [['wrong', 'After a wrong answer']]],
  ['A form you know better: turn it over', 'Same in A and B. An easy one: the front letter, the verb and the ending are all there.', [['flip', 'The front'], ['plain', 'The back']]],
  ['Two forms that look the same', 'Same in A and B. The ayah decides, and the choices never hold both meanings.', [['twin', 'The question'], ['twin-back', 'The back']]],
  ['A letter that has dropped out, and a joined word', 'Same in A and B.', [['missing', 'A root letter is gone'], ['attached', 'Never found alone in the Quran']]],
  ['End of a review', 'Same in A and B.', [['done', 'Done for today']]],
];
writeFileSync(out, `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verb deck: every step</title><style>
:root{color-scheme:light}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#0b1a20;background:#eef3f4}
header,section{max-width:1500px;margin:auto;padding:24px}h1{font-size:1.7rem;margin:0}h2{font-size:1.25rem;margin:0}p{margin:.3rem 0 0;max-width:70ch;color:#40545b}
.bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;padding:10px 24px;background:#fbfdfd;border-bottom:1px solid #c5d2d5}
.bar label{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border:1.5px solid #8fa3a8;border-radius:10px;cursor:pointer}.bar label:has(:checked){background:#0b1a20;color:#fbfdfd}
.bar label:focus-within{outline:2px solid #00594a;outline-offset:2px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:14px;align-items:start}figure{margin:0}figcaption{font-weight:600;margin-bottom:6px}
img{display:block;width:100%;border:1px solid #c5d2d5;border-radius:10px;box-sizing:border-box}.phone{display:none;max-width:390px}
body:has(#ph:checked) .desk{display:none}body:has(#ph:checked) .phone{display:block}body:has(#ph:checked) .two{grid-template-columns:repeat(2,minmax(0,390px));gap:32px}
section{border-top:1px solid #c5d2d5}@media(max-width:560px){.two{gap:10px}header,section{padding:16px}}
</style></head><body><header><h1>The verb deck: every step</h1><p>Two versions of the Verbs page. The cards are the same in both. The Arabic, the counts and the ayahs are real; the learner is a sample.</p></header>
<div class="bar" role="radiogroup" aria-label="Screen size"><label><input type="radio" name="s" id="de" checked>Computer</label><label><input type="radio" name="s" id="ph">Phone</label></div>
${STEPS.map(([t, d, l], i) => `<section><h2>${i + 1}. ${t}</h2><p>${d}</p><div class="two">${l.map(x => fig(...x)).join('')}</div></section>`).join('\n')}</body></html>`);
process.exit(0);
