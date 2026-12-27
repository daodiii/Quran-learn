// tests/flashcards-verbs.spec.ts: the verb deck (docs/superpowers/specs/2026-12-13-flashcards-design.md, Release 3).
import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const file = JSON.parse(readFileSync('src/data/flashcards/verb-sets.json', 'utf8'));
const sets: string[][] = file.sets.map((s: { words: { k: string }[] }) => s.words.map(w => w.k));
interface Card { k: string; ar: string; en: string; count: number; note: string | null }
const cards = new Map<string, Card>();
for (let n = 1; n <= sets.length; n++) for (const c of JSON.parse(readFileSync(`public/data/flashcards/verbs/set-${n}.json`, 'utf8')).cards) cards.set(c.k, c);
const KEY = 'qg-flashcards-verbs', WORDS = 'qg-flashcards';
const FAR = 9e8;

const seed = (page: Page, key: string, state: unknown) =>
  page.addInitScript(([k, v]) => { if (!sessionStorage.getItem(k)) { localStorage.setItem(k, v); sessionStorage.setItem(k, '1'); } },
    [key, typeof state === 'string' ? state : JSON.stringify(state)] as const);
const verbs = (c: Record<string, { box: number; due: number; seen?: number }>) => ({ v: 1, startedAt: 1, cards: c });
const saved = (page: Page) => page.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
const option = (page: Page, text: string) => page.locator('.fc-opt', { has: page.getByText(text, { exact: true }) });
// The page puts an invisible joiner between two letters the font would melt together.
const formOn = async (page: Page) => (await page.locator('.fc-face.front .fc-word').textContent())!.replace(/\u200d/g, '').normalize('NFC');
const scan = async (page: Page) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const r = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
};
const noSideways = (page: Page) => page.evaluate(() => { scrollTo(999, scrollY); return scrollX; });
const small = (page: Page) => page.locator('main a:visible, main button:visible, main select:visible').evaluateAll(els => els
  .filter(e => !e.closest('dl, .fc-lead') && e.getBoundingClientRect().height < 44).map(e => e.textContent));

test.describe('Verb review', () => {
  test('a first review: 5 new forms, only the files it needs, and the ayah without its meaning', async ({ page }) => {
    const files: string[] = [];
    page.on('request', r => { if (r.url().includes('/data/')) files.push(new URL(r.url()).pathname); });
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.fc-rv-top')).toContainText('1 of 5');
    expect(await formOn(page)).toBe(cards.get(sets[0][0])!.ar.normalize('NFC'));
    await expect(page.locator('.fc-face.front mark.fc-hit')).toBeVisible();
    await expect(page.locator('.fc-face.front small')).toHaveCount(0);
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect(files).toEqual(['/data/flashcards/verbs/set-1.json']);
  });

  test('a right and a wrong pick: the back says which, and the box moves', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/');
    await option(page, cards.get(sets[0][0])!.en).click();
    await expect(page.locator('.fc-res')).toHaveText('Correct');
    await expect(page.locator('.fc-face.back .fc-det-m')).toHaveText(cards.get(sets[0][0])!.en);
    await expect(page.locator('.fc-face.back .fc-wbw small').first()).toBeVisible();
    await expect(page.locator('.fc-face.back .ayah-play')).toHaveAttribute('data-audio-src', /everyayah\.com/);
    expect((await saved(page)).cards[sets[0][0]].box).toBe(2);
    await page.getByRole('button', { name: /Next card/ }).click();
    const right = cards.get(sets[0][1])!.en;
    const wrong = (await page.locator('.fc-ot').allTextContents()).find(t => t !== right)!;
    await option(page, wrong).click();
    await expect(page.locator('.fc-res')).toHaveText(`Not quite. You picked “${wrong}”.`);
    await expect(page.locator('#say')).toHaveText(`Not quite. It means ${right}.`);
    expect((await saved(page)).cards[sets[0][1]].box).toBe(1);
  });

  test('a whole set by keyboard alone, and a reload keeps progress', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/?set=1');
    await expect(page.locator('.fc-rv-top')).toContainText('1 of 20');
    for (let i = 0; i < 20; i++) {
      if (i === 3) { await page.reload(); await expect(page.locator('.fc-rv-top')).toContainText('1 of 17'); }
      const texts = await page.locator('.fc-ot').allTextContents();
      await page.keyboard.press(String(texts.indexOf(cards.get(sets[0][i])!.en) + 1));
      await expect(page.locator('.fc-res')).toHaveText('Correct');
      await page.keyboard.press('Space');
    }
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeFocused();
    await expect(page.locator('.fc-done')).toContainText('You went over 17 verb forms. 17 moved up.');
    await expect(page.getByRole('link', { name: 'Back to Set 1' })).toHaveAttribute('href', '/flashcards/verbs/set-1/');
    expect(Object.keys((await saved(page)).cards)).toHaveLength(20);
  });

  test('a flip card: Space turns, a second Space does not answer, K judges', async ({ page }) => {
    const k = sets[5].find(x => cards.get(x)!.note)!;
    await seed(page, KEY, verbs({ [k]: { box: 3, due: 1, seen: 1 } }));
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.fc-judge')).toBeHidden();
    await page.keyboard.press('Space');
    await expect(page.locator('.fc-face.back .fc-note').first()).toHaveText(cards.get(k)!.note!);
    await page.keyboard.press('Space');
    expect((await saved(page)).cards[k].box).toBe(3);
    await page.keyboard.press('k');
    await expect(page.locator('.fc-rv-top')).toContainText('2 of 6');
    expect((await saved(page)).cards[k].box).toBe(4);
  });

  test('by touch on a phone: choices on the screen, then the result and Next, nothing sideways', async ({ browser }) => {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
    await page.goto('/flashcards/verbs/review/');
    for (let i = 0; i < 5; i++) {
      await expect(page.locator('.fc-opt').last()).toBeInViewport({ ratio: 1 });
      expect(await small(page)).toEqual([]);
      await page.locator('.fc-opt').last().tap();
      await expect(page.locator('.fc-res')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: /Next card/ })).toBeInViewport({ ratio: 1 });
      expect(await noSideways(page)).toBe(0);
      await page.getByRole('button', { name: /Next card/ }).tap();
    }
    await expect(page.locator('.fc-done')).toContainText('You went over 5 verb forms');
    await page.context().close();
  });

  test('word progress is the same before and after a verb review', async ({ page }) => {
    const raw = JSON.stringify({ v: 1, cards: { 'قَالَ|V': { box: 4, due: 1 } }, startedAt: 1, myWords: {} });
    await seed(page, WORDS, raw);
    await page.goto('/flashcards/verbs/review/');
    await page.locator('.fc-opt').first().click();
    expect(await page.evaluate(k => localStorage.getItem(k), WORDS)).toBe(raw);
  });

  test('blocked storage still works and says so; no file means a plain message', async ({ page, browser }) => {
    await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError'); }; });
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.fc-status')).toContainText('will not stay');
    await page.locator('.fc-opt').first().click();
    await expect(page.locator('.fc-res')).toBeVisible();
    const other = await browser.newPage();
    await other.route('**/data/flashcards/verbs/*.json', r => r.abort());
    await other.goto('/flashcards/verbs/review/');
    await expect(other.getByRole('alert')).toContainText('did not load');
    await other.close();
  });

  test('axe: the front, the back after a pick, and a flip back', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect(await scan(page)).toEqual([]);
    await page.locator('.fc-opt').first().click();
    await page.waitForTimeout(400);
    expect(await scan(page)).toEqual([]);
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(verbs({ [sets[0][3]]: { box: 3, due: 1, seen: 1 } }))]);
    await page.reload();
    await page.getByRole('button', { name: /Turn over/ }).click();
    await page.waitForTimeout(400);
    expect(await scan(page)).toEqual([]);
  });
});
