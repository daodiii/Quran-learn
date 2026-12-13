// tests/flashcards.spec.ts: Quran word flashcards (docs/superpowers/specs/2026-12-13-flashcards-design.md).
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const setsFile = JSON.parse(readFileSync('src/data/flashcards/sets.json', 'utf8'));
const sets: string[][] = setsFile.sets.map((s: { words: { k: string }[] }) => s.words.map(w => w.k));
const KEY = 'qg-flashcards';

const seed = (page: Page, state: unknown) =>
  page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1'); } },
    [KEY, JSON.stringify(state)] as const);
const block = (page: Page) =>
  page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError'); }; });
const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

test.describe('Flashcards home', () => {
  test('a first visit offers Set 1 and states the share of the first 200 words', async ({ page }) => {
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: 'Start with Set 1' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start Set 1' })).toHaveAttribute('href', '/flashcards/review/');
    await expect(page.locator('.fc-axis')).toContainText('Sets 1 to 10: 66.7%');
    await expect(page.locator('#meter-h')).toContainText('32.7%');
    await expect(page.locator('#strip a')).toHaveCount(10);
    await expect(page.locator('#set-rows tr[data-set]')).toHaveCount(10);
    await expect(page.locator('.fc-nosave')).toHaveCount(0);
    expect(await page.content()).not.toContain('66.3');
  });

  test("Start at Set 5 puts Sets 1-4 into light review and goes to the review", async ({ page }) => {
    await page.goto('/flashcards/');
    await page.getByLabel('Start at').selectOption('5');
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page).toHaveURL(/\/flashcards\/review\/\?start=5$/);
    const s = await saved(page);
    const keys = Object.keys(s.cards);
    expect(keys).toHaveLength(80);
    expect(keys.sort()).toEqual(sets.slice(0, 4).flat().sort());
    expect(Object.values(s.cards).every((c: any) => c.box === 3)).toBe(true);
  });

  test('a returning learner sees what is due and the bar takes their progress', async ({ page }) => {
    const now = Date.now();
    const cards: Record<string, { box: number; due: number }> = {};
    sets[0].forEach((k, i) => { cards[k] = { box: 5, due: now + 9e8 }; if (i < 3) cards[k] = { box: 2, due: now - 1000 }; });
    await seed(page, { v: 1, startedAt: now, cards, myWords: {} });
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: '3 words due today' })).toBeVisible();
    await expect(page.locator('.fc-today')).toContainText('10 new words from Set 2');
    await expect(page.getByRole('link', { name: 'Start review' })).toBeVisible();
    await expect(page.locator('#strip a[data-set="1"]')).toHaveClass('now');
    await expect(page.locator('#set-rows tr[data-set="1"] .known')).toHaveText('17 / 20');
    await expect(page.locator('#meter-h')).toContainText('You know 17 words');
  });

  test('blocked storage still offers Start and says progress will not stay', async ({ page }) => {
    await block(page);
    await page.goto('/flashcards/');
    await expect(page.getByRole('link', { name: 'Start Set 1' })).toBeVisible();
    await expect(page.locator('.fc-nosave')).toContainText('will not stay');
  });

  test('no sideways scroll on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/flashcards/');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
  });
});
