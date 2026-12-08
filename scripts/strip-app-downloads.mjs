// The lesson books (public/downloads/quranic-grammar-level-*.pdf, ~180 MB with the print edition) are
// downloads for the website only. Capacitor copies dist/ into the apps, so the mobile scripts run this
// after the build to take the books out of dist/ first. The website build keeps them.
import { readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const dir = join('dist', 'downloads');
let removed = 0;
for (const name of readdirSync(dir)) {
  if (/^quranic-grammar-level-\d.*\.pdf$/.test(name)) {
    rmSync(join(dir, name));
    removed += 1;
  }
}
if (removed === 0) throw new Error(`strip-app-downloads: no lesson books found in ${dir}; was the site built?`);
console.log(`strip-app-downloads: left ${removed} lesson-book PDFs out of the app`);
