// The free books for the rest of the site, made like the lesson books (src/lib/lesson-book.ts):
// the 42 hadith and the resource guides. Each book has two A4 editions. "screen" has PDF bookmarks and is
// the main download; "print" has none and words things for paper. The pages are
// src/pages/ebooks/books/[book].astro; scripts/render-ebook-pdf.ts makes the PDFs in public/downloads.
import { statSync } from 'node:fs';

export const SITE_BOOKS = ['forty-hadith', 'resources'] as const;
export type SiteBook = (typeof SITE_BOOKS)[number];

export const SITE_BOOK_EDITIONS = ['screen', 'print'] as const;
export type SiteBookEdition = (typeof SITE_BOOK_EDITIONS)[number];

const suffix = (edition: SiteBookEdition) => (edition === 'print' ? '-print' : '');

/** The PDF's base name. The hadith book keeps the name its download link has always had. */
const PDF_BASE: Record<SiteBook, string> = {
  'forty-hadith': 'forty-hadith',
  resources: 'quranic-grammar-resources',
};

/** Route of the book page under /ebooks/, also the render script's slug. */
export const siteBookSlug = (book: SiteBook, edition: SiteBookEdition = 'screen') => `books/${book}${suffix(edition)}`;

/** File name of the PDF in public/downloads. */
export const siteBookPdfName = (book: SiteBook, edition: SiteBookEdition = 'screen') => `${PDF_BASE[book]}${suffix(edition)}.pdf`;

/** Download link for the PDF. */
export const siteBookPdfHref = (book: SiteBook, edition: SiteBookEdition = 'screen') => `/downloads/${siteBookPdfName(book, edition)}`;

/** Every PDF these books write, for the app strip script and the tests. */
export const SITE_BOOK_PDFS = SITE_BOOKS.flatMap((b) => SITE_BOOK_EDITIONS.map((e) => siteBookPdfName(b, e)));

/**
 * Lines in the resource guides that only make sense on a website. Each rule is
 * [regex source, screen replacement, print replacement], applied in order to the rendered HTML of the
 * guides (where an apostrophe may have become ’, so rules match it with a dot). The book page applies them in the browser; site-books.test.ts checks each one still matches
 * the guide text, and that no screen-only words are left after them.
 */
export const RESOURCE_WORDING: ReadonlyArray<readonly [string, string, string]> = [
  [String.raw`\s*\(click to expand\)`, '', ''],
  [
    String.raw`Click lesson links to see concepts explained in full pedagogical context`,
    'Each entry names the lessons that explain it in full',
    'Each entry names the lessons that explain it in full',
  ],
  [
    String.raw`Use your browser.s search function \(Ctrl\+F \/ Cmd\+F\) to find specific English terms`,
    "Use your PDF reader's search to find an English term",
    'The lists below give every term under its Arabic letter',
  ],
  [String.raw`Every number on this page`, 'Every number in this guide', 'Every number in this guide'],
  [String.raw`\bthis page\b`, 'this guide', 'this guide'],
  [String.raw`\bThis page\b`, 'This guide', 'This guide'],
];

/** Words that must not be left in the resources book after RESOURCE_WORDING (checked in the browser too). */
export const SCREEN_ONLY = /\bclick\b|Ctrl\+F|Cmd\+F|Show Answer|this page\b/i;

/** Applies RESOURCE_WORDING for one edition; hits[i] counts the matches of rule i. */
export function resourceWording(html: string, edition: SiteBookEdition): { html: string; hits: number[] } {
  const hits = RESOURCE_WORDING.map(() => 0);
  let out = html;
  RESOURCE_WORDING.forEach(([source, screen, print], i) => {
    out = out.replace(new RegExp(source, 'g'), () => {
      hits[i] += 1;
      return edition === 'print' ? print : screen;
    });
  });
  return { html: out, hits };
}

/** "8.9 MB": the size of a PDF in public/downloads, read from the file so a link never shows an old size. */
export function pdfSize(file: string): string {
  const mb = statSync(`public/downloads/${file}`).size / 1048576;
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`;
}

/** The line next to every book download on the site: who the books are for. */
export const OFFLINE_NOTE =
  'Download it once and read it on your phone or computer with no internet. It is a good choice if your connection comes and goes, for example if you live in the countryside.';

/**
 * The version of all the books: the date they were last made. It is printed on the cover of every book and on
 * /books/, so a reader can see whether the book they saved is older than the one online. Change it whenever the
 * books are rendered again with changed content, and render every book, so the covers match the page.
 */
export const BOOKS_VERSION = '8 December 2026';
