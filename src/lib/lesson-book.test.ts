import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bookLessons, bookReview, lessonCode, optionLetter, bookPdfName, bookSlug, isBookLevel, printWording, PRINT_WORDING } from './lesson-book.ts';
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

test('editions: the print book has its own route and file', () => {
  assert.equal(bookSlug(2), 'lessons/level-2');
  assert.equal(bookSlug(2, 'print'), 'lessons/level-2-print');
  assert.equal(bookPdfName(2, 'print'), 'quranic-grammar-level-2-print.pdf');
});

test('print wording rewrites every "Next word" sentence in the lessons, and every rule is used', () => {
  const dir = 'src/content/lessons';
  const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.mdx'));
  const hits = PRINT_WORDING.map(() => 0);
  let before = 0;
  for (const f of files) {
    // MDX bold becomes <strong> in the rendered lesson, which is what the book page rewrites.
    const html = readFileSync(join(dir, f), 'utf8').replace(/\*\*Next word\*\*/g, '<strong>Next word</strong>');
    before += (html.match(/Next word/g) ?? []).length;
    const out = printWording(html);
    out.hits.forEach((n, i) => { hits[i] += n; });
    assert.ok(!out.html.includes('Next word'), `${f} still says "Next word" after the print rewording`);
  }
  assert.ok(before >= 30, `expected about 33 "Next word" mentions, found ${before}`);
  assert.equal(hits.reduce((a, b) => a + b, 0), before, 'each mention is rewritten by exactly one rule');
  hits.forEach((n, i) => assert.ok(n > 0, `rule ${i} (${PRINT_WORDING[i][0]}) matches nothing`));
});

test('print wording keeps the sentence readable', () => {
  const nw = '<strong>Next word</strong>';
  assert.equal(printWording(`Press ${nw} and try each answer first.`).html, 'Try each answer first.');
  assert.equal(printWording(`Press ${nw}. Before you read each card, say it.`).html, 'Before you read each card, say it.');
  assert.equal(printWording(`Say each answer first, then press ${nw}. For each phrase`).html, 'Say each answer first, then read the card. For each phrase');
});
