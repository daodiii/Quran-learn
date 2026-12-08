/**
 * scripts/render-ebook-pdf.ts
 *
 * Renders ebook(s) (and listing preview images) to PDF/PNG
 * by serving the built static site locally and using Playwright.
 *
 * Uses the system Chrome installation via channel: 'chrome' to avoid
 * needing a separate Playwright Chromium download.
 *
 * Usage:
 *   npm run build                                  # produce dist/
 *   npx tsx scripts/render-ebook-pdf.ts            # render all ebooks
 *   npx tsx scripts/render-ebook-pdf.ts sampler   # render a single ebook by slug
 */

import { chromium, type Browser, type Page } from 'playwright';
import { createServer } from 'http';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { BOOK_LEVELS, bookSlug, bookPdfName } from '../src/lib/lesson-book.ts';
import { SITE_BOOKS, SITE_BOOK_EDITIONS, siteBookSlug, siteBookPdfName } from '../src/lib/site-books.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '..', 'dist');
const OUT_DIR = path.resolve(__dirname, '..', 'dist', 'ebooks');
const PORT = 4322;

interface EbookTarget {
  slug: string;          // route slug under /ebooks/
  pdfName: string;       // output filename in dist/ebooks/
  listingPrefix: string; // prefix for listing PNGs
  kind?: 'lessons' | 'book'; // flowing A4 book: numbers its own TOC, no listing images, free download copy
  print?: boolean;       // print edition: no PDF outline
}

const EBOOKS: EbookTarget[] = [
  {
    slug: 'sampler',
    pdfName: 'al-fatiha-sampler.pdf',
    listingPrefix: 'listing',
  },
  {
    slug: 'reference-companion',
    pdfName: 'reference-companion.pdf',
    listingPrefix: 'reference-companion-listing',
  },
  // One A4 book per level: every lesson, answers after each lesson (src/pages/ebooks/lessons/[level].astro).
  ...BOOK_LEVELS.map((level): EbookTarget => ({
    slug: bookSlug(level),
    pdfName: bookPdfName(level),
    listingPrefix: '',
    kind: 'lessons',
  })),
  // The print edition of the same books: no outline, no "Press Next word" (target "lessons-print").
  ...BOOK_LEVELS.map((level): EbookTarget => ({
    slug: bookSlug(level, 'print'),
    pdfName: bookPdfName(level, 'print'),
    listingPrefix: '',
    kind: 'lessons',
    print: true,
  })),
  // The A4 books for the hadith and the resource guides, both editions (src/pages/ebooks/books/[book].astro).
  // The hadith screen edition replaces the old half-letter forty-hadith.pdf under the same name.
  ...SITE_BOOKS.flatMap((book) => SITE_BOOK_EDITIONS.map((edition): EbookTarget => ({
    slug: siteBookSlug(book, edition),
    pdfName: siteBookPdfName(book, edition),
    listingPrefix: '',
    kind: 'book',
    print: edition === 'print',
  }))),
];

// The free books are committed here so the deployed site can serve them.
const DOWNLOADS_DIR = path.resolve(__dirname, '..', 'public', 'downloads');

// ---------- mini static file server ----------
async function startServer(): Promise<{ close: () => void }> {
  const types: Record<string, string> = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.woff2': 'font/woff2',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.json': 'application/json',
  };
  const server = createServer(async (req, res) => {
    let url = (req.url || '/').split('?')[0];
    if (url.endsWith('/')) url += 'index.html';
    const filePath = path.join(DIST, decodeURIComponent(url));
    try {
      const data = await fs.readFile(filePath);
      res.setHeader('Content-Type', types[path.extname(filePath)] ?? 'application/octet-stream');
      res.end(data);
    } catch {
      res.statusCode = 404;
      res.end('Not found');
    }
  });
  await new Promise<void>((resolve) => server.listen(PORT, resolve));
  return { close: () => server.close() };
}

// ---------- render targets ----------
async function extractPageNumbers(page: Page, target: EbookTarget): Promise<Record<string, number>> {
  await page.emulateMedia({ media: 'print' });
  await page.goto(`http://localhost:${PORT}/ebooks/${target.slug}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  // 5.5" x 8.5" at 96dpi = 528 x 816 CSS pixels per page.
  return await page.evaluate(() => {
    const PAGE_HEIGHT_PX = 816;
    const map: Record<string, number> = {};
    const anchors = document.querySelectorAll('[data-toc-anchor]');
    anchors.forEach(el => {
      const anchor = el.getAttribute('data-toc-anchor');
      if (!anchor) return;
      const rect = (el as HTMLElement).getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const pageNumber = Math.floor(top / PAGE_HEIGHT_PX) + 1;
      map[anchor] = pageNumber;
    });
    return map;
  });
}

async function renderPdfWithToc(page: Page, target: EbookTarget) {
  let pageMap: Record<string, number> = {};
  try {
    pageMap = await extractPageNumbers(page, target);
    console.log(`Extracted ${Object.keys(pageMap).length} TOC anchors for ${target.slug}`);
  } catch (err) {
    console.warn(`Pass 1 (TOC extraction) failed for ${target.slug}; rendering without TOC page numbers.`, err);
  }

  await page.emulateMedia({ media: 'print' });
  await page.goto(`http://localhost:${PORT}/ebooks/${target.slug}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  if (Object.keys(pageMap).length > 0) {
    await page.evaluate((map) => {
      const slots = document.querySelectorAll('[data-toc-page-for]');
      slots.forEach(s => {
        const anchor = s.getAttribute('data-toc-page-for');
        if (!anchor) return;
        const num = map[anchor];
        if (num != null) s.textContent = String(num);
      });
    }, pageMap);
  }

  const out = path.join(OUT_DIR, target.pdfName);
  await page.pdf({
    path: out,
    width: '5.5in',
    height: '8.5in',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  console.log(`PDF written: ${out}`);
}

async function renderPdf(page: Page, target: EbookTarget) {
  await page.emulateMedia({ media: 'print' });
  await page.goto(`http://localhost:${PORT}/ebooks/${target.slug}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(OUT_DIR, target.pdfName);
  await page.pdf({
    path: out,
    width: '5.5in',
    height: '8.5in',
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
  });
  console.log(`PDF written: ${out}`);
}

const PDF_OPTIONS = {
  width: '5.5in',
  height: '8.5in',
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: 0, right: 0, bottom: 0, left: 0 },
} as const;

/** The lesson books are A4; their @page rules set the size, this only matches it. */
const A4_PDF_OPTIONS = { ...PDF_OPTIONS, width: '210mm', height: '297mm', outline: true, tagged: true } as const;
const A4_PRINT_PDF_OPTIONS = { ...A4_PDF_OPTIONS, outline: false } as const;

/** Counts pages in a Chromium-written PDF (its page objects are plain, uncompressed dictionaries). */
function countPdfPages(pdf: Buffer): number {
  return (pdf.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

/**
 * The A4 books flow across pages, so a chapter's page is not its position divided by
 * the page height. Instead: render every unit (cover, about, contents, each lesson, hadith or guide)
 * on its own, count its pages, and add them up to get each hadith's first page. Each unit
 * starts on a fresh page, so the counts add up exactly; the final PDF is checked against the sum.
 */
async function renderBookPdf(page: Page, target: EbookTarget) {
  const options = target.print ? A4_PRINT_PDF_OPTIONS : A4_PDF_OPTIONS;
  const base = `http://localhost:${PORT}/ebooks/${target.slug}/`;
  await page.emulateMedia({ media: 'print' });
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const bookError = await page.evaluate(() => document.documentElement.getAttribute('data-book-error'));
  if (bookError) throw new Error(`${target.slug}: ${bookError}`);
  const units: string[] = await page.evaluate(() =>
    Array.from(document.querySelectorAll('[data-unit]')).map((el) => el.getAttribute('data-unit') as string),
  );

  const pageCounts: Record<string, number> = {};
  for (const unit of units) {
    await page.goto(`${base}?only=${unit}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // Chrome's first print after a load is sometimes far too long (a lesson of 38 pages came out at 172),
    // so print until two counts in a row agree.
    let count = countPdfPages(await page.pdf(options));
    for (let tries = 0; tries < 5; tries += 1) {
      const again = countPdfPages(await page.pdf(options));
      if (again === count) break;
      console.warn(`  ${unit}: ${count} pages, then ${again}; printing again`);
      count = again;
    }
    pageCounts[unit] = count;
  }

  const firstPage: Record<string, number> = {};
  let next = 1;
  for (const unit of units) {
    firstPage[unit] = next;
    next += pageCounts[unit];
  }
  const expectedTotal = next - 1;
  console.log(`Counted ${units.length} units, ${expectedTotal} pages expected for ${target.slug}`);
  console.log('Pages per unit:', units.map((u) => `${u}=${pageCounts[u]}`).join(' '));

  await page.goto(base, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const filled = await page.evaluate((map) => {
    let n = 0;
    document.querySelectorAll('[data-toc-page-for]').forEach((slot) => {
      const num = map[slot.getAttribute('data-toc-page-for') ?? ''];
      if (num != null) {
        slot.textContent = String(num);
        n += 1;
      }
    });
    return n;
  }, firstPage);
  const slots = await page.evaluate(() => document.querySelectorAll('[data-toc-page-for]').length);
  if (filled !== slots || slots === 0) {
    throw new Error(`Expected ${slots} contents entries to get a page number, filled ${filled}`);
  }

  let pdf = await page.pdf(options);
  // Same first-print problem as above: print again until the page count settles.
  for (let tries = 0; tries < 5 && countPdfPages(pdf) !== expectedTotal; tries += 1) {
    pdf = await page.pdf(options);
  }
  const total = countPdfPages(pdf);
  if (total !== expectedTotal) {
    throw new Error(`Page numbers in the contents are wrong: the PDF has ${total} pages, the units add up to ${expectedTotal}`);
  }

  await fs.mkdir(DOWNLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(OUT_DIR, target.pdfName), pdf);
  await fs.writeFile(path.join(DOWNLOADS_DIR, target.pdfName), pdf);
  console.log(`PDF written: ${path.join(OUT_DIR, target.pdfName)} and public/downloads/${target.pdfName} (${total} pages, ${(pdf.length / 1048576).toFixed(1)} MB)`);
}

async function renderListingImages(page: Page, target: EbookTarget) {
  const sizes = [
    { suffix: 'cover',    out: `${target.listingPrefix}-cover.png`,    width: 1600, height: 2400 },
    { suffix: 'spread-1', out: `${target.listingPrefix}-spread-1.png`, width: 1200, height: 1500 },
    { suffix: 'spread-2', out: `${target.listingPrefix}-spread-2.png`, width: 1200, height: 1500 },
    { suffix: 'spread-3', out: `${target.listingPrefix}-spread-3.png`, width: 1200, height: 1500 },
  ];
  for (const s of sizes) {
    await page.setViewportSize({ width: s.width, height: s.height });
    await page.goto(
      `http://localhost:${PORT}/ebooks/${target.slug}-preview-${s.suffix}/`,
      { waitUntil: 'networkidle' }
    );
    await page.evaluate(() => document.fonts.ready);
    const out = path.join(OUT_DIR, s.out);
    await page.screenshot({ path: out, fullPage: false, omitBackground: false });
    console.log(`Image written: ${out}`);
  }
}

// ---------- main ----------
async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const slugFilter = process.argv[2];

  // "lessons" renders the five level books, "lessons-print" their print edition; "books" and "books-print"
  // the hadith and resources books; a slug renders one book; nothing renders all of them.
  const groups: Record<string, (e: EbookTarget) => boolean> = {
    lessons: (e) => e.kind === 'lessons' && !e.print,
    'lessons-print': (e) => e.kind === 'lessons' && Boolean(e.print),
    books: (e) => e.kind === 'book' && !e.print,
    'books-print': (e) => e.kind === 'book' && Boolean(e.print),
  };
  const targets = slugFilter && groups[slugFilter]
    ? EBOOKS.filter(groups[slugFilter])
    : slugFilter
      ? EBOOKS.filter(e => e.slug === slugFilter)
      : EBOOKS;

  if (targets.length === 0) {
    throw new Error(`No ebook target matches slug "${slugFilter}". Known: ${EBOOKS.map(e => e.slug).join(', ')}`);
  }

  const srv = await startServer();
  let browser: Browser | null = null;
  try {
    // Use system Chrome (channel: 'chrome') rather than downloading
    // a separate Playwright Chromium binary.
    browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage();
    for (const t of targets) {
      console.log(`\n=== Rendering: ${t.slug} ===`);
      if (t.kind === 'lessons' || t.kind === 'book') {
        await renderBookPdf(page, t);
        continue; // no listing images: these books are free downloads, not shop listings
      }
      if (t.slug === 'sampler') {
        await renderPdf(page, t);
      } else {
        await renderPdfWithToc(page, t);
      }
      await renderListingImages(page, t);
    }
  } finally {
    if (browser) await browser.close();
    srv.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
