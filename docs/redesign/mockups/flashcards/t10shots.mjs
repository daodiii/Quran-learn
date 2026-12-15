// Headless shots of the T10/T11 views (needs the preview on 4391). usage: node t10shots.mjs <outdir>
import { chromium } from 'playwright';
const out = process.argv[2], B = 'http://localhost:4391';
const now = Date.now();
const finder = JSON.stringify({ v: 1, words: [
  { k: 'قَالَ|V', box: 1, due: now - 1000, added: now - 5000 },
  { k: 'صَبْر|N', box: 0, due: now - 1000, added: now - 4000 },
  { k: 'رَحْمَة|N', box: 2, due: now + 9e8, added: now - 3500 },
  { k: 'phrase|bismillah', box: 0, due: now - 1000, added: now - 3000 }] });
const fc = JSON.stringify({ v: 1, startedAt: now, myWords: {}, cards: { 'كَانَ|V': { box: 2, due: now - 1000, seen: 1 } } });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const w of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 } });
  await ctx.addInitScript(([f, c]) => {
    if (sessionStorage.getItem('s')) return;
    localStorage.setItem('qg-finder-words', f); localStorage.setItem('qg-flashcards', c);
    localStorage.setItem('qg-cookie-consent', 'denied'); sessionStorage.setItem('s', '1');
  }, [finder, fc]);
  const page = await ctx.newPage(), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(B + '/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${out}/home-due-${w}.png` });
  await page.goto(B + '/flashcards/', { waitUntil: 'networkidle' });
  await page.locator('#mine').scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/fc-mine-${w}.png` });
  await page.goto(B + '/flashcards/review/?deck=mine', { waitUntil: 'networkidle' });
  await page.waitForSelector('.fc-opt');
  // show the saved word outside the 200 (it may come second)
  if ((await page.locator('.fc-face.front .fc-word').textContent()) !== 'صَبْر') { await page.locator('.fc-opt').first().click(); await page.getByRole('button', { name: /Next/ }).click(); }
  await page.screenshot({ path: `${out}/mine-front-${w}.png` });
  await page.locator('.fc-opt').first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/mine-back-${w}.png`, fullPage: true });
  await page.goto(B + '/resources/find/#mine', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  await page.getByRole('link', { name: 'Review these in Flashcards' }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${out}/finder-link-${w}.png` });
  console.log(w, 'errors:', errs.length ? errs.join(' | ') : 'none');
  await ctx.close();
}
await browser.close();
