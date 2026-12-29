// Walks the built flashcards pages (a preview of `npm run build`) and makes built-flow.html: every step of the
// flow as it really looks, computer and phone side by side. The page is not in git; run this again to remake it.
//   node docs/redesign/mockups/flashcards/built-walk.cjs http://localhost:4391
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE = process.argv[2] || 'http://localhost:4391';
const OUT = path.join(__dirname, 'built-flow.html');
const CHROME = process.env.CHROME_PATH || 'C:/Users/daodi/AppData/Local/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-win64/chrome-headless-shell.exe';
const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, '../../../../', f), 'utf8'));
const words = read('public/data/flashcards/set-1.json').cards;
const verbs = read('public/data/flashcards/verbs/set-1.json').cards;
const sets = read('src/data/flashcards/sets.json').sets.map(s => s.words.map(w => w.k));
const T = new Date('2027-01-05T10:00:00').getTime(), DAY = 86400000, MIN = 60000;

const SIZES = [['computer', 1440, 900], ['phone', 390, 844], ['short', 375, 548]];
// The short phone (about what Safari shows on the smallest iPhone) is drawn only where the height matters.
const SHORT = new Set(['w-first', 'w-meet', 'w-ask', 'w-turned', 'v-first', 'v-ask']);
const STEPS = [
  ['w-first', 'Words home, a first visit', 'The Start block comes first. The cookie notice is shown as a new visitor gets it: on a tall phone it is clear of Start, on a short phone it still covers Start until it is answered.'],
  ['w-set', 'Set page', 'One new line under Start: new words come five at a time.'],
  ['w-meet', 'A new word is shown first', 'One word per screen, with its meaning and a verse. Five of these, then the questions.'],
  ['w-ask', 'The question', 'No site menu. The word, four answers, all on the first screen.'],
  ['w-right', 'After a right answer', 'The back of the card takes the place of the answers. One button at the bottom.'],
  ['w-wrong', 'After a wrong answer', 'It says what was picked, shows the right meaning, and that the word comes back.'],
  ['w-again', 'The missed word comes back', 'Later in the same sitting, marked "Again", with the answers in a new order.'],
  ['w-flip', 'A word you know better', 'No answers to pick from: say the meaning to yourself, then turn the card.'],
  ['w-turned', 'The card turned over', 'Two buttons: Not yet, or I knew it.'],
  ['w-done', 'The end of a sitting', 'What was gone over, the words that needed a second try, the week ahead, and a lesson that uses the words.'],
  ['h-due', 'Home when you come back', 'The bar first (stripes show words being learned), then today, then the week ahead.'],
  ['h-left', 'Home after stopping early', 'It says what is left and offers to finish.'],
  ['h-done', 'Home when today is done', 'When the next review is, and how many words it has.'],
  ['v-first', 'Verbs home, a first visit', 'The same Start block, and the same cookie notice over Start on a short phone.'],
  ['v-set', 'Verb set page', 'The key for the lines under the letters.'],
  ['v-meet', 'A new verb form is shown first', 'How it is built comes first.'],
  ['v-ask', 'The verb question', 'Who is doing it, and when?'],
  ['v-back', 'The back of a verb card', 'Shorter: the other forms of the verb open on a tap.'],
];

const wordState = (cards) => JSON.stringify({ v: 1, startedAt: T - 9 * DAY, myWords: {}, cards });
const sitting = () => ({ // one word known well (turn over), then ten new words
  [sets[0][0]]: { box: 3, due: T - 2000, seen: T - 5 * DAY },
});
const coming = () => Object.fromEntries(sets[0].map((k, i) => [k, i < 12
  ? { box: 5, due: T + (3 + i) * DAY, seen: T - 20 * DAY }
  : { box: 2, due: T - (i - 11) * 20 * MIN, seen: T - 3 * DAY }]));
const left = () => ({
  ...Object.fromEntries(sets[0].slice(0, 10).map((k, i) => [k, { box: 3, due: T + (1 + i % 4) * DAY + 3600000, seen: T - 6 * DAY }])),
  [sets[0][10]]: { box: 2, due: T - 20 * MIN + DAY, seen: T - 20 * MIN },
  [sets[0][11]]: { box: 2, due: T - 19 * MIN + DAY, seen: T - 19 * MIN },
  [sets[0][12]]: { box: 1, due: T - 8 * MIN, seen: T - 18 * MIN },
});
const done = () => Object.fromEntries(sets[0].map((k, i) => [k, i < 10
  ? { box: 3, due: T + (2 + i % 5) * DAY, seen: T - 6 * DAY }
  : { box: 2, due: T - (25 - i) * MIN + DAY, seen: T - (25 - i) * MIN }]));

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: CHROME });
  const shots = {};
  for (const [size, w, h] of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: size === 'computer' ? 1 : 2 });
    const page = await ctx.newPage();
    await page.clock.setFixedTime(new Date(T));
    const shot = async (id) => {
      await page.waitForTimeout(350);
      shots[`${id}-${size}`] = (await page.screenshot({ type: 'jpeg', quality: 72 })).toString('base64');
    };
    const store = (o) => page.evaluate((o) => { localStorage.clear(); for (const k in o) localStorage.setItem(k, o[k]); }, o);
    const quiet = { 'qg-cookie-consent': 'declined' };

    // A first visit, with the cookie notice.
    await page.goto(BASE + '/flashcards/set-1/');
    await store({});
    await page.goto(BASE + '/flashcards/');
    await page.waitForTimeout(1200);
    await shot('w-first');
    await store(quiet);
    await page.goto(BASE + '/flashcards/set-1/');
    await shot('w-set');

    // One sitting: a word from before, then ten new words. One new word is missed on purpose.
    await store({ ...quiet, 'qg-flashcards': wordState(sitting()) });
    await page.goto(BASE + '/flashcards/review/');
    const seen = new Set();
    const once = async (id) => { if (!seen.has(id)) { seen.add(id); await shot(id); } };
    let missed = false;
    for (let i = 0; i < 80; i++) {
      await page.waitForSelector('.fc-face, .fc-done');
      if (await page.locator('.fc-done').count()) { await once('w-done'); break; }
      if (await page.locator('.fc-face.meet').count()) { await once('w-meet'); await page.locator('#bar button').click(); await page.waitForTimeout(60); continue; }
      if (await page.locator('.fc-face.turn').count()) {
        await once('w-flip');
        await page.locator('#bar button').click();
        await page.waitForSelector('.fc-judge');
        await once('w-turned');
        await page.waitForTimeout(400);
        await page.locator('.fc-judge button').last().click();
        continue;
      }
      const ar = (await page.locator('.fc-face.front .fc-word').innerText()).trim();
      const card = words.find(c => c.ar === ar);
      const again = /Again/.test(await page.locator('.fc-kind').innerText());
      if (again) await once('w-again'); else await once('w-ask');
      const opts = page.locator('.fc-opt');
      const texts = await page.locator('.fc-ot').allInnerTexts();
      const right = card ? texts.indexOf(card.gloss) : 0;
      await page.waitForTimeout(400); // a tap on the spot of the last button inside 350 ms is taken as a double tap
      if (!missed && !again && seen.has('w-right')) {
        missed = true;
        await opts.nth((right + 1) % 4).click();
        await page.waitForSelector('.fc-res');
        await once('w-wrong');
      } else {
        await opts.nth(Math.max(0, right)).click();
        await page.waitForSelector('.fc-res');
        await once('w-right');
      }
      await page.locator('#bar button').click();
    }

    // The home page in its three states for a learner who has started.
    for (const [id, cards] of [['h-due', coming()], ['h-left', left()], ['h-done', done()]]) {
      await store({ ...quiet, 'qg-flashcards': wordState(cards) });
      await page.goto(BASE + '/flashcards/');
      await page.waitForSelector('.fc-week');
      await shot(id);
    }

    // Verbs.
    await store({});
    await page.goto(BASE + '/flashcards/verbs/');
    await page.waitForTimeout(1200);
    await shot('v-first');
    await store(quiet);
    await page.goto(BASE + '/flashcards/verbs/set-1/');
    await shot('v-set');
    await page.goto(BASE + '/flashcards/verbs/review/');
    await page.waitForSelector('.fc-face.meet');
    await shot('v-meet');
    while (await page.locator('.fc-face.meet').count()) { await page.locator('#bar button').click(); await page.waitForTimeout(80); }
    await page.waitForSelector('.fc-opt');
    await shot('v-ask');
    const form = (await page.locator('.fc-face.front .fc-word').innerText()).replace(/\s/g, '');
    const verb = verbs.find(c => c.ar === form), answers = await page.locator('.fc-ot').allInnerTexts();
    await page.waitForTimeout(400);
    await page.locator('.fc-opt').nth(Math.max(0, verb ? answers.indexOf(verb.en) : 0)).click();
    await page.waitForSelector('.fc-res');
    await shot('v-back');
    await ctx.close();
  }
  await browser.close();

  const missing = STEPS.flatMap(([id]) => SIZES.filter(([s]) => s !== 'short' || SHORT.has(id)).map(([s]) => `${id}-${s}`)).filter(k => !shots[k]);
  const img = (id, size, w) => shots[`${id}-${size}`]
    ? `<img class="${size}" src="data:image/jpeg;base64,${shots[`${id}-${size}`]}" width="${w}" alt="${size}" loading="lazy">`
    : `<p class="none">not captured</p>`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flashcards as built: every step</title>
<style>
  body{margin:0;padding:28px clamp(16px,4vw,48px) 80px;font:16px/1.5 system-ui,sans-serif;background:#f3f5f6;color:#101820}
  h1{font-size:1.7rem;margin:0 0 4px} .lead{margin:0 0 28px;color:#47525c;max-width:70ch}
  section{margin:0 0 44px} h2{font-size:1.15rem;margin:0 0 2px} h2 span{color:#6a7680;font-weight:400;margin-right:.4em}
  .what{margin:0 0 12px;color:#47525c;max-width:80ch}
  .pair{display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap}
  figure{margin:0} figcaption{font-size:.8rem;color:#6a7680;margin:0 0 4px;text-transform:uppercase;letter-spacing:.05em}
  img{display:block;height:auto;border:1px solid #cdd4da;border-radius:10px;background:#fff}
  img.computer{width:min(100%,900px)} img.phone{width:300px} img.short{width:290px}
  .none{color:#9a2020}
</style></head><body>
<h1>Flashcards as built: every step</h1>
<p class="lead">These are pictures of the real pages from the build on branch feat/flashcards-flow, not mockups. Computer on the left (1440 by 900), then a phone (390 by 844). Where the height of the screen matters there is a third picture: a short phone (375 by 548, about what Safari shows on the smallest iPhone). The words and verbs are real cards from Set 1.</p>
${STEPS.map(([id, title, what], i) => `<section><h2><span>${i + 1}</span>${title}</h2><p class="what">${what}</p>
<div class="pair"><figure><figcaption>Computer</figcaption>${img(id, 'computer', 1440)}</figure><figure><figcaption>Phone</figcaption>${img(id, 'phone', 390)}</figure>${SHORT.has(id) ? `<figure><figcaption>Short phone</figcaption>${img(id, 'short', 375)}</figure>` : ''}</div></section>`).join('\n')}
</body></html>`;
  fs.writeFileSync(OUT + '.tmp', html);
  fs.renameSync(OUT + '.tmp', OUT);
  console.log(`wrote ${OUT}: ${(html.match(/<img /g) || []).length} pictures, ${(html.length / 1048576).toFixed(1)} MB${missing.length ? `; MISSING ${missing.join(', ')}` : ''}`);
})().catch(e => { console.error(e); process.exit(1); });
