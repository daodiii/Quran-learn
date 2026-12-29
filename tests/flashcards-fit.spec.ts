// tests/flashcards-fit.spec.ts: the study view and the first screen of the two home pages on five screen sizes, with
// the cards that take the most room: the longest meaning, the longest verse on the front, the longest wrong answer
// (tasks/flashcards-todo.md, F7). 548 px high is Safari on a small iPhone with its bars showing.
import { test, expect, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const SIZES = [[1440, 900], [390, 844], [390, 660], [360, 640], [375, 548]] as const;
// The four answers of a card change by the day, so every run is the same day.
const NOW = new Date('2027-01-05T10:00:00');
const T = NOW.getTime();

interface Ayah { words: string[] }
interface Word { k: string; ar: string; gloss: string; twin?: boolean; ayah: Ayah }
interface Verb { k: string; ar: string; en: string; ayah: Ayah; pool: { en: string }[] }
const read = <C>(dir: string, n: number): C[] =>
  Array.from({ length: n }, (_, i) => JSON.parse(readFileSync(`public/data/flashcards/${dir}set-${i + 1}.json`, 'utf8')).cards as C[]).flat();
const words = read<Word>('', 50), verbs = read<Verb>('verbs/', 10);
const most = <C>(list: C[], size: (c: C) => number) => [...list].sort((a, b) => size(b) - size(a))[0];
const verse = (c: { ayah: Ayah }) => c.ayah.words.join(' ').length;

const HARD_WORDS: [string, Word][] = [
  ['the word with the longest meaning', most(words, c => c.gloss.length)],
  ['the look-alike word with the longest verse on its front', most(words.filter(c => c.twin), verse)],
];
const HARD_VERBS: [string, Verb][] = [
  ['the verb form with the longest meaning', most(verbs, c => c.en.length)],
  ['the verb form with the longest verse on its front', most(verbs, verse)],
  ['the verb form with the longest wrong answer', most(verbs, c => Math.max(...c.pool.map(p => p.en.length)))],
];

// The longest answers a card can show: any meaning of the sets (words), any other form of a verb (verbs).
const LONG_WORDS = [...new Set(words.map(c => c.gloss))].sort((a, b) => b.length - a.length).slice(0, 4);
const LONG_VERBS = [...new Set(verbs.flatMap(c => c.pool.map(p => p.en)))].sort((a, b) => b.length - a.length).slice(0, 4);

const box = async (l: Locator) => (await l.boundingBox())!;
/** How many px of `a` lie under `b` (0 when they do not touch). */
const under = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
  a.x < b.x + b.width && b.x < a.x + a.width ? Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)) : 0;
const sideways = (page: Page) => page.evaluate(() => { scrollTo(999, scrollY); const x = scrollX; scrollTo(0, scrollY); return x; });
const small = (page: Page) => page.locator('main a:visible, main button:visible, main summary:visible').evaluateAll(els => els
  .filter(e => !e.closest('dl') && !e.closest('.fc-det-note') && e.getBoundingClientRect().height < 44).map(e => e.textContent));

/** Every screen: nothing sideways, targets 44 px, and the page is at its top. */
async function screen(page: Page, what: string) {
  expect.soft(await page.evaluate(() => scrollY), `${what}: the page starts at its top`).toBe(0);
  expect.soft(await sideways(page), `${what}: no sideways scroll`).toBe(0);
  expect.soft(await small(page), `${what}: targets 44 px`).toEqual([]);
}
/** These are whole on the first screen, and the bar (when it shows) is over none of them (its own buttons aside). */
async function clear(page: Page, what: string, ...parts: Locator[]) {
  const bar = page.locator('#bar'), barBox = (await bar.isVisible()) ? await box(bar) : null;
  for (const p of parts) {
    await expect.soft(p, `${what}: on the first screen`).toBeInViewport({ ratio: 1 });
    if (barBox && !(await p.evaluate(e => !!e.closest('#bar')))) expect.soft(Math.round(under(await box(p), barBox)), `${what}: px under the bar`).toBe(0);
  }
}
/** The three wrong answers become the longest ones there are, so the four answers take the most room they ever can. */
const longest = (page: Page, right: string, long: string[]) => page.evaluate(([r, l]) => {
  let i = 0;
  for (const t of document.querySelectorAll('.fc-ot')) if (t.textContent !== r) t.textContent = l[i++];
}, [right, long] as const);

/** One card as a question and as a turn-over card. */
async function card(page: Page, name: string, o: { key: string; state: (box: number) => unknown; url: string; right: string; long: string[] }) {
  const put = (b: number) => page.evaluate(([k, v]) => localStorage.setItem(k, v), [o.key, JSON.stringify(o.state(b))] as const);
  // The question: the word and all four answers on the first screen.
  await put(1);
  await page.goto(o.url);
  const opts = page.locator('.fc-opt');
  await expect(opts).toHaveCount(4);
  await longest(page, o.right, o.long.filter(t => t !== o.right).slice(0, 3));
  await screen(page, `${name}, the question`);
  await clear(page, `${name}, the question`, page.locator('.fc-face.front .fc-word'), ...(await opts.all()));
  // A wrong pick: the result, the meaning, the line that it comes back and Next card.
  await opts.filter({ hasNot: page.getByText(o.right, { exact: true }) }).first().click();
  await page.waitForTimeout(350); // the turn
  await screen(page, `${name}, after a wrong pick`);
  await clear(page, `${name}, after a wrong pick`, page.locator('.fc-res'), page.locator('.fc-det-m'), page.locator('.sv-hint'), page.locator('#bar button'));
  // The same card as a turn-over card.
  await put(3);
  await page.goto(o.url);
  await expect(page.getByRole('button', { name: /Turn over/ })).toBeVisible();
  await screen(page, `${name}, to turn over`);
  await clear(page, `${name}, to turn over`, page.locator('.fc-face.front .fc-word'), page.locator('#bar button'));
  await page.locator('.fc-face.front').click();
  await page.waitForTimeout(350);
  await screen(page, `${name}, turned`);
  await clear(page, `${name}, turned`, page.locator('.fc-det-m'), ...(await page.locator('.fc-judge button').all()));
}

for (const [w, h] of SIZES) test.describe(`${w}×${h}`, () => {
  test.use({ viewport: { width: w, height: h } });
  test.beforeEach(async ({ page }) => { test.setTimeout(90_000); await page.clock.setFixedTime(NOW); await page.goto('/flashcards/set-1/'); });

  test('word cards: the question, after a pick, and the turn-over card', async ({ page }) => {
    for (const [name, c] of HARD_WORDS) await card(page, name, {
      key: 'qg-flashcards', url: '/flashcards/review/', right: c.gloss, long: LONG_WORDS,
      state: b => ({ v: 1, startedAt: 1, myWords: {}, cards: { [c.k]: { box: b, due: T - 1000, seen: 1 } } }),
    });
  });

  test('verb cards: the question, after a pick, and the turn-over card', async ({ page }) => {
    for (const [name, c] of HARD_VERBS) await card(page, name, {
      key: 'qg-flashcards-verbs', url: '/flashcards/verbs/review/', right: c.en, long: LONG_VERBS,
      state: b => ({ v: 1, startedAt: 1, cards: { [c.k]: { box: b, due: T - 1000, seen: 1 } } }),
    });
  });

  test('a new word and a new verb form: the word, its meaning and the button', async ({ page }) => {
    for (const url of ['/flashcards/review/', '/flashcards/verbs/review/?set=7']) {
      await page.evaluate(() => localStorage.clear());
      await page.goto(url);
      await expect(page.locator('.fc-face.meet')).toBeVisible();
      await screen(page, `${url}, a new one`);
      await clear(page, `${url}, a new one`, page.locator('.fc-word'), page.locator('.fc-det-m'), page.locator('#bar button'));
    }
  });

  test('the end of a sitting', async ({ page }) => {
    // Set 1 with one word due: it is missed, then right, so the end has a second-try list and the week.
    const a = words[0];
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), ['qg-flashcards', JSON.stringify({ v: 1, startedAt: 1, myWords: {},
      cards: { ...Object.fromEntries(words.slice(0, 20).map(c => [c.k, { box: 5, due: T + 9e8, seen: 1 }])), [a.k]: { box: 2, due: T - 1000, seen: 1 } } })] as const);
    await page.goto('/flashcards/review/?set=1');
    await page.locator('.fc-opt').filter({ hasNot: page.getByText(a.gloss, { exact: true }) }).first().click();
    await page.locator('#bar button').click();
    await page.locator('.fc-opt', { has: page.getByText(a.gloss, { exact: true }) }).click();
    await page.locator('#bar button').click();
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await screen(page, 'the end');
    await expect.soft(page.locator('.sv-list li')).toHaveCount(1);
    const week = await box(page.locator('.fc-week ol')), last = await box(page.locator('.fc-week li').last());
    expect.soft(last.x + last.width, 'the seven days fit the width').toBeLessThanOrEqual(week.x + week.width + 0.5);
  });

  for (const [name, url, start] of [['words', '/flashcards/', 'Start Set 1'], ['verbs', '/flashcards/verbs/', 'Start Set 1']] as const)
    test(`a first visit to the ${name} home: Start is on the first screen; the cookie notice is clear of it`, async ({ page }) => {
      await page.evaluate(() => localStorage.clear());
      await page.goto(url);
      const go = page.getByRole('link', { name: start });
      await expect(go).toBeVisible();
      await page.waitForTimeout(1200); // the notice comes in about 450 ms after load
      const notice = page.locator('#cookie-banner');
      const g = await box(go), n = (await notice.isVisible()) ? await box(notice) : null;
      const covered = n ? under(g, n) : 0;
      // The notice is a short strip along the bottom on phones: it covers no part of Start at any of the five sizes.
      const line = `${w}×${h} ${name}: Start at y ${Math.round(g.y)} to ${Math.round(g.y + g.height)}; notice ${n ? `at y ${Math.round(n.y)} to ${Math.round(n.y + n.height)}, ${Math.round(n.width)} px wide` : 'not shown'}; ${Math.round(covered)} of ${Math.round(g.height)} px of Start covered`;
      test.info().annotations.push({ type: 'cookie notice', description: line });
      console.log(line);
      expect.soft(g.y + g.height, 'Start is on the first screen').toBeLessThanOrEqual(h);
      expect.soft(n, 'the cookie notice shows on a first visit').not.toBeNull();
      expect.soft(Math.round(covered), 'px of Start under the cookie notice').toBe(0);
      if (n && w <= 600) expect.soft(Math.round(n.height), 'the notice is a short strip on a phone').toBeLessThanOrEqual(72);
      expect.soft(await sideways(page), 'no sideways scroll').toBe(0);
      expect.soft(await small(page), 'targets 44 px').toEqual([]);
    });
});
