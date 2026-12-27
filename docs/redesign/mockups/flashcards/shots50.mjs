// Headless screenshots of mockups D and E. usage: node shots50.mjs <outdir>
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
const out = process.argv[2], b = await chromium.launch({ channel: 'chrome', headless: true });
for (const [w, h] of [[1440, 1000], [390, 844]]) for (const p of ['d50-stages', 'e50-tiles']) for (const v of ['mid', 'start']) {
  const page = await b.newPage({ viewport: { width: w, height: h } }); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto(pathToFileURL(`${import.meta.dirname}/${p}.html`).href + `?view=${v}`); await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${p}-${v}-${w}.png`, fullPage: true });
  const small = await page.$$eval('main a,main button,main summary,main select', e => e.filter(x => x.offsetHeight && x.offsetHeight < 44).map(x => x.textContent.slice(0, 20) + x.offsetHeight));
  const side = await page.evaluate(() => { scrollTo(50, 0); return scrollX; });
  console.log(p, v, w, 'errors', errs, 'small', small, 'side', side); await page.close();
}
await b.close();
