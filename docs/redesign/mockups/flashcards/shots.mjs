// Screenshots the flashcard mockups, headless (nothing opens on screen).
//   node docs/redesign/mockups/flashcards/shots.mjs [a b c]
// Per mockup: home, first visit, 4-choice card, right and wrong answer, flip card, back, a little word's back, done;
// at 1440 and 390 px. Phone review screens are taken at screen size so the fixed bottom bar sits where it really does.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, 'shots');
mkdirSync(out, { recursive: true });
const files = { a: 'a-desk.html', b: 'b-meter.html', c: 'c-ayah.html' };
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['a', 'b', 'c'];
const views = ['home', 'start', 'choice', 'right', 'wrong', 'flip', 'back', 'thin', 'done'];
const sizes = [['desk', 1440, 900], ['phone', 390, 844]];
const exe = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1243', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = await chromium.launch({ headless: true, executablePath: exe });
for (const n of names) {
  for (const [tag, w, h] of sizes) {
    for (const v of views) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'phone' ? 2 : 1 });
      const page = await ctx.newPage();
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(pathToFileURL(join(here, files[n])).href + '?view=' + v);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(450);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await page.screenshot({ path: join(out, `${n}.${tag}.${v}.png`), fullPage: tag === 'desk' || v === 'home' || v === 'start' || v === 'done' });
      console.log(`${n} ${tag} ${v}: overflow ${over}px${errors.length ? ' ERR ' + errors.join('; ') : ''}`);
      await ctx.close();
    }
  }
}
await browser.close();
