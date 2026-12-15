// The free books (public/downloads: the lesson books quranic-grammar-level-*.pdf, ~180 MB with the print
// edition, the hadith book forty-hadith*.pdf and the resources book quranic-grammar-resources*.pdf) are
// downloads for the website only. Capacitor copies dist/ into the apps, so the mobile scripts run this
// after the build to take the books out of dist/ first. The website build keeps them.
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const dir = join('dist', 'downloads');
let removed = 0;
for (const name of readdirSync(dir)) {
  if (/^(quranic-grammar-level-\d|quranic-grammar-resources|forty-hadith).*\.pdf$/.test(name)) {
    rmSync(join(dir, name));
    removed += 1;
  }
}
if (removed === 0) throw new Error(`strip-app-downloads: no books found in ${dir}; was the site built?`);
console.log(`strip-app-downloads: left ${removed} book PDFs out of the app`);
