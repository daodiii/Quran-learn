import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bookLessons, bookReview, lessonCode, optionLetter, bookPdfName, isBookLevel } from './lesson-book.ts';
import { REVIEW_QUESTIONS } from '../data/review-questions/index.ts';

const lesson = (id: string, level: number, order: number, draft = false) => ({ id, data: { level, order, draft } });

test('bookLessons keeps one level, drops drafts, sorts by order', () => {
  const all = [lesson('b', 1, 2), lesson('x', 2, 1), lesson('a', 1, 1), lesson('d', 1, 3, true)];
  assert.deepEqual(bookLessons(all, 1).map((l) => l.id), ['a', 'b']);
});

test('bookLessons refuses two lessons with the same order', () => {
  assert.throws(() => bookLessons([lesson('a', 3, 4), lesson('b', 3, 4)], 3), /share order 4/);
});

test('the review at the end of book N is the site review for level N+1', () => {
  assert.equal(bookReview(1)?.nextLevel, 2);
  assert.equal(bookReview(1)?.questions, REVIEW_QUESTIONS[2]);
  assert.equal(bookReview(4)?.questions, REVIEW_QUESTIONS[5]);
  assert.equal(bookReview(5), null);
});

test('labels', () => {
  assert.equal(lessonCode(1, 2), 'L1.02');
  assert.equal(lessonCode(3, 14), 'L3.14');
  assert.equal(optionLetter(0), 'A');
  assert.equal(optionLetter(3), 'D');
  assert.equal(bookPdfName(4), 'quranic-grammar-level-4.pdf');
  assert.ok(isBookLevel(5));
  assert.ok(!isBookLevel(6));
});
