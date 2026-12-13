// Headless screenshots of the real flashcard pages (needs npm run preview on 4391). usage: node pshots.mjs <outdir> <path> <name> [state.json] [js]
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const [out, path, name, stateFile, extra] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const [w, hgt] of [[1440, 1000], [390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: hgt } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  if (stateFile) await page.addInitScript(v => { if (!sessionStorage.getItem('s')) { localStorage.setItem('qg-flashcards', v); sessionStorage.setItem('s', '1'); } }, readFileSync(stateFile, 'utf8'));
  await page.goto('http://localhost:4391' + path, { waitUntil: 'networkidle' });
  if (extra) await page.evaluate(extra);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${out}/${name}-${w}.png`, fullPage: true });
  console.log(name, w, 'errors:', errs.length ? errs : 'none');
  await ctx.close();
}
await browser.close();
