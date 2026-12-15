// Headless shots of the site header at several widths (needs npm run preview on 4391). usage: node navshots.mjs <outdir>
import { chromium } from 'playwright';
const out = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
for (const w of [1440, 1100, 900, 390]) {
  const page = await browser.newPage({ viewport: { width: w, height: 300 } });
  await page.goto('http://localhost:4391/flashcards/', { waitUntil: 'networkidle' });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  await page.screenshot({ path: `${out}/nav-${w}.png` });
  if (w === 390) { await page.locator('.sn-burger').click(); await page.waitForTimeout(300); await page.setViewportSize({ width: 390, height: 844 }); await page.screenshot({ path: `${out}/nav-390-open.png` }); }
  console.log(w, 'overflow', over);
  await page.close();
}
await browser.close();
