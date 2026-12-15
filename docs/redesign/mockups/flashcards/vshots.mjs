// Screenshots the verb card mockup headless: node docs/redesign/mockups/flashcards/vshots.mjs
import { chromium } from 'playwright';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const exe = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1243', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = await chromium.launch({ headless: true, executablePath: exe });
for (const [tag, w, h] of [['desk', 1440, 900], ['phone', 390, 844]]) for (const v of ['front', 'back']) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: tag === 'phone' ? 2 : 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(join(here, 'verbs.html')).href + '?view=' + v);
  await page.waitForTimeout(400);
  const over = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await page.screenshot({ path: join(here, 'shots', `v.${tag}.${v}.png`), fullPage: true });
  console.log(tag, v, 'overflow', over, 'errors', errors.length);
  await ctx.close();
}
await browser.close();
