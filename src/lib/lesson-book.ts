// The printable lesson books: one PDF per level, every lesson in full, with the answers to its
// questions on the pages after it. The page is src/pages/ebooks/lessons/[level].astro; the PDFs are
// made by scripts/render-ebook-pdf.ts and served from public/downloads.
import { REVIEW_QUESTIONS, type ReviewQuestion } from '../data/review-questions/index.ts';

export const BOOK_LEVELS = [1, 2, 3, 4, 5] as const;
export type BookLevel = (typeof BOOK_LEVELS)[number];

export const isBookLevel = (n: number): n is BookLevel => (BOOK_LEVELS as readonly number[]).includes(n);

/** Route of the book page under /ebooks/, also the render script's slug. */
export const bookSlug = (level: BookLevel) => `lessons/level-${level}`;

/** File name of the PDF in public/downloads. */
export const bookPdfName = (level: BookLevel) => `quranic-grammar-level-${level}.pdf`;

/** Download link for the PDF. */
export const bookPdfHref = (level: BookLevel) => `/downloads/${bookPdfName(level)}`;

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
