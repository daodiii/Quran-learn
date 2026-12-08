// The printable lesson books: one PDF per level, every lesson in full, with the answers to its
// questions on the pages after it. The page is src/pages/ebooks/lessons/[level].astro; the PDFs are
// made by scripts/render-ebook-pdf.ts and served from public/downloads.
import { REVIEW_QUESTIONS, type ReviewQuestion } from '../data/review-questions/index.ts';

export const BOOK_LEVELS = [1, 2, 3, 4, 5] as const;
export type BookLevel = (typeof BOOK_LEVELS)[number];

export const isBookLevel = (n: number): n is BookLevel => (BOOK_LEVELS as readonly number[]).includes(n);

/**
 * Two editions of each book. "screen" is the download linked from /learn: it has a PDF outline (bookmarks).
 * "print" is for paper: no outline, and the lesson lines that say "Press Next word" are reworded,
 * because on paper every card of the word-by-word panel is already shown.
 */
export const BOOK_EDITIONS = ['screen', 'print'] as const;
export type BookEdition = (typeof BOOK_EDITIONS)[number];

const editionSuffix = (edition: BookEdition) => (edition === 'print' ? '-print' : '');

/** Route of the book page under /ebooks/, also the render script's slug. */
export const bookSlug = (level: BookLevel, edition: BookEdition = 'screen') => `lessons/level-${level}${editionSuffix(edition)}`;

/** File name of the PDF in public/downloads. */
export const bookPdfName = (level: BookLevel, edition: BookEdition = 'screen') =>
  `quranic-grammar-level-${level}${editionSuffix(edition)}.pdf`;

/** Download link for the PDF. */
export const bookPdfHref = (level: BookLevel, edition: BookEdition = 'screen') => `/downloads/${bookPdfName(level, edition)}`;

interface LessonLike {
  id: string;
  data: { level: number; order: number; draft?: boolean };
}

/** The published lessons of one level, in teaching order. Two lessons with one order number is a content bug. */
export function bookLessons<T extends LessonLike>(all: T[], level: BookLevel): T[] {
  const lessons = all.filter((l) => l.data.level === level && !l.data.draft).sort((a, b) => a.data.order - b.data.order);
  for (let i = 1; i < lessons.length; i += 1) {
    if (lessons[i].data.order === lessons[i - 1].data.order) {
      throw new Error(`Level ${level}: ${lessons[i - 1].id} and ${lessons[i].id} share order ${lessons[i].data.order}`);
    }
  }
  return lessons;
}

/** "L1.02": the short code the site uses for a lesson. */
export const lessonCode = (level: number, order: number) => `L${level}.${String(order).padStart(2, '0')}`;

/** A, B, C … for answer options. */
export const optionLetter = (k: number) => String.fromCharCode(65 + k);

/**
 * The review test at the end of a level book. The level-N review on the site covers levels 1 to N-1,
 * so it belongs at the end of book N-1, as the check before moving on. The last book has none.
 */
export function bookReview(level: BookLevel): { nextLevel: BookLevel; questions: ReviewQuestion[] } | null {
  if (level === 5) return null;
  const nextLevel = (level + 1) as 2 | 3 | 4 | 5;
  return { nextLevel, questions: REVIEW_QUESTIONS[nextLevel] };
}

/**
 * The print edition rewords every lesson sentence that tells the reader to press the panel's
 * "Next word" button. Each rule is [regex source, replacement], applied in order to the lesson HTML,
 * where the button name is <strong>Next word</strong>. The book page applies them in the browser,
 * so they are plain strings; lesson-book.test.ts checks them against every such sentence in the lessons.
 */
const NW = '<strong>Next word</strong>';
export const PRINT_WORDING: ReadonlyArray<readonly [string, string]> = [
  [String.raw`Try each answer before you press ${NW}\.`, 'Try each answer before you read the card.'],
  [String.raw`Say each answer first, then press ${NW}\.`, 'Say each answer first, then read the card.'],
  [String.raw`Press ${NW} until the last card,`, 'Read on to the last card,'],
  [String.raw`Press ${NW} to see them\.`, 'The cards show them.'],
  [String.raw`Press ${NW} (?:in the panel )?to (?:go|move) through the verse\.`, 'Go through the verse card by card.'],
  [String.raw`Press ${NW} to go through it\.`, 'Go through it card by card.'],
  [String.raw`Press ${NW} (?:in the panel )?and try`, 'Try'],
  [String.raw`Press ${NW} (?:in the panel )?and say`, 'Say'],
  [String.raw`Press ${NW} (?:in the panel )?and answer`, 'Answer'],
  [String.raw`Press ${NW} (?:in the panel )?and watch`, 'Watch'],
  [String.raw`Press ${NW}\.\s*`, ''],
];

/** Applies PRINT_WORDING to one piece of HTML; hits[i] counts the matches of rule i. */
export function printWording(html: string): { html: string; hits: number[] } {
  const hits = PRINT_WORDING.map(() => 0);
  let out = html;
  PRINT_WORDING.forEach(([source, replacement], i) => {
    out = out.replace(new RegExp(source, 'g'), () => {
      hits[i] += 1;
      return replacement;
    });
  });
  return { html: out, hits };
}
