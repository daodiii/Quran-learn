// tests/flashcards-verbs.spec.ts: the verb deck (docs/superpowers/specs/2026-12-13-flashcards-design.md, Release 3).
import { test, expect, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const file = JSON.parse(readFileSync('src/data/flashcards/verb-sets.json', 'utf8'));
const sets: string[][] = file.sets.map((s: { words: { k: string }[] }) => s.words.map(w => w.k));
interface Card { k: string; ar: string; en: string; count: number; note: string | null; parts: { role: string }[] }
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
const formOn = async (page: Page) => (await page.locator('.fc-word').textContent())!.normalize('NFC');
const arOf = (k: string) => cards.get(k)!.ar.normalize('NFC');
/** Listen asks for the recitation of the verse (answered here, so no test plays sound from the network). */
const listens = async (page: Page, button: Locator) => {
  await page.route(/everyayah\.com/, r => r.fulfill({ status: 404, body: '' }));
  const asked = page.waitForRequest(/everyayah\.com\/.+\.mp3/);
  await button.click();
  await asked;
};
/** New forms are shown first, five at a time: goes past them to the next question. */
const pastMeets = async (page: Page) => {
  await page.locator('.fc-face, .fc-done').first().waitFor();
  while (await page.locator('.fc-face.meet').count()) await page.locator('#bar button').click();
};
const scan = async (page: Page) => {
  const { default: AxeBuilder } = await import('@axe-core/playwright');
  const r = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
  return r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
};
const noSideways = (page: Page) => page.evaluate(() => { scrollTo(999, scrollY); return scrollX; });
const small = (page: Page) => page.locator('main a:visible, main button:visible, main select:visible').evaluateAll(els => els
  .filter(e => !e.closest('dl') && e.getBoundingClientRect().height < 44).map(e => e.textContent));

test.describe('Verb review', () => {
  test('a first review: 5 new forms, only the files it needs, and the ayah without its meaning', async ({ page }) => {
    const files: string[] = [];
    page.on('request', r => { if (r.url().includes('/data/flashcards/')) files.push(new URL(r.url()).pathname); });
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.sv-top')).toContainText('5 forms to go');
    await expect(page.locator('header, footer')).toHaveCount(0); // the study view: no site menu
    await listens(page, page.locator('.fc-face.meet .ayah-play'));
    // Each new form is shown first: what it means and how it is built.
    for (let i = 0; i < 5; i++) {
      const meet = page.locator('.fc-face.meet');
      await expect(meet.locator('.fc-kind')).toHaveText(`New form · ${i + 1} of 5`);
      expect(await formOn(page)).toBe(arOf(sets[0][i]));
      await expect(meet.locator('.fc-det-m')).toHaveText(cards.get(sets[0][i])!.en);
      await expect(meet.getByRole('heading', { name: 'How it is built' })).toBeVisible();
      await expect(page.locator('.fc-opt')).toHaveCount(0);
      await page.getByRole('button', { name: i < 4 ? /Next form/ : /Start the questions/ }).click();
    }
    expect(await saved(page)).toBeNull();
    expect(await formOn(page)).toBe(arOf(sets[0][0]));
    await expect(page.locator('.fc-face.front mark.fc-hit')).toBeVisible();
    await expect(page.locator('.fc-face.front small')).toHaveCount(0);
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect(files).toEqual(['/data/flashcards/verbs/set-1.json']);
  });

  test('a right and a wrong pick: the back says which, and the box moves', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/');
    await pastMeets(page);
    await option(page, cards.get(sets[0][0])!.en).click();
    await expect(page.locator('.fc-res')).toHaveText('Correct');
    await expect(page.locator('.fc-opt')).toHaveCount(0); // the back takes the place of the answers
    await expect(page.locator('.fc-face.back .fc-det-m')).toHaveText(cards.get(sets[0][0])!.en);
    expect((await page.locator('.fc-face.back .fc-vtop .ar').textContent())!.normalize('NFC')).toBe(arOf(sets[0][0])); // the form stays in sight
    // The other forms of the verb are one tap away.
    const more = page.locator('.fc-face.back details.sv-more');
    await expect(more.locator('table')).toBeHidden();
    await more.locator('summary').click();
    await expect(more.locator('table')).toBeVisible();
    await expect(page.locator('.fc-face.back .fc-wbw small').first()).toBeVisible();
    await expect(page.locator('.fc-face.back .ayah-play')).toHaveAttribute('data-audio-src', /everyayah\.com/);
    await listens(page, page.locator('.fc-face.back .ayah-play'));
    expect((await saved(page)).cards[sets[0][0]].box).toBe(2);
    await page.getByRole('button', { name: /Next card/ }).click();
    const right = cards.get(sets[0][1])!.en;
    const wrong = (await page.locator('.fc-ot').allTextContents()).find(t => t !== right)!;
    await option(page, wrong).click();
    await expect(page.locator('.fc-res')).toHaveText(`Not quite. You picked “${wrong}”.`);
    await expect(page.locator('#say')).toHaveText(`Not quite. It means ${right}. This form comes back in a moment.`);
    await expect(page.locator('#bar')).toContainText('This form comes back in a moment.');
    expect((await saved(page)).cards[sets[0][1]].box).toBe(1);
    await expect(page.locator('.sv-top')).toContainText('4 forms to go');
  });

  test('a missed form comes back after three others, its answers in a new order, and ends in box 2', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/');
    await pastMeets(page);
    const [a, ...rest] = sets[0].slice(0, 5);
    const first = await page.locator('.fc-ot').allTextContents();
    await option(page, first.find(t => t !== cards.get(a)!.en)!).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    for (const k of rest.slice(0, 3)) {
      expect(await formOn(page)).toBe(arOf(k));
      await option(page, cards.get(k)!.en).click();
      await page.getByRole('button', { name: /Next card/ }).click();
    }
    expect(await formOn(page)).toBe(arOf(a));
    await expect(page.locator('.fc-kind')).toHaveText('Again · Verbs · Set 1');
    const second = await page.locator('.fc-ot').allTextContents();
    expect([...second].sort()).toEqual([...first].sort());
    expect(second.indexOf(cards.get(a)!.en)).not.toBe(first.indexOf(cards.get(a)!.en));
    await option(page, cards.get(a)!.en).click();
    expect((await saved(page)).cards[a].box).toBe(2);
    await page.getByRole('button', { name: /Next card/ }).click();
    expect(await formOn(page)).toBe(arOf(rest[3]));
    await option(page, cards.get(rest[3])!.en).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    const done = page.locator('.fc-done');
    await expect(done).toContainText('You went over 5 new verb forms. 4 moved up. 1 needed a second try and was right in the end.');
    await expect(done.locator('.sv-list li')).toHaveCount(1);
    await expect(done.locator('.sv-list b')).toHaveText(cards.get(a)!.en);
    await expect(done.locator('.fc-week li')).toHaveCount(7);
    await expect(done).toContainText('5 verb forms are being learned. A form counts as known after three right answers spread over four days.');
  });

  test('a whole set by keyboard alone, and a reload keeps progress', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/?set=1');
    await expect(page.locator('.sv-top')).toContainText('20 forms to go');
    for (let i = 0; i < 20; i++) {
      if (i === 3) { await page.reload(); await expect(page.locator('.sv-top')).toContainText('17 forms to go'); }
      await page.locator('.fc-face').waitFor();
      while (await page.locator('.fc-face.meet').count()) await page.keyboard.press('Space'); // new forms, five at a time
      expect(await formOn(page)).toBe(arOf(sets[0][i]));
      const texts = await page.locator('.fc-ot').allTextContents();
      await page.keyboard.press(String(texts.indexOf(cards.get(sets[0][i])!.en) + 1));
      await expect(page.locator('.fc-res')).toHaveText('Correct');
      await page.keyboard.press('Space');
    }
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeFocused();
    await expect(page.locator('.fc-done')).toContainText('You went over 17 new verb forms. 17 moved up.');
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
    await expect(page.locator('.sv-top')).toContainText('6 forms to go');
    await page.keyboard.press('k');
    await expect(page.locator('.sv-top')).toContainText('5 forms to go');
    expect((await saved(page)).cards[k].box).toBe(4);
  });

  test('by touch on a phone: choices on the screen, then the result and Next, nothing sideways', async ({ browser }) => {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
    await page.goto('/flashcards/verbs/review/');
    for (let i = 0; i < 5; i++) { // the new forms: the button stays on the screen
      const go = page.locator('#bar button');
      await expect(go).toBeInViewport({ ratio: 1 });
      expect(await small(page)).toEqual([]);
      expect(await noSideways(page)).toBe(0);
      await go.tap();
      await page.waitForTimeout(400); // a second tap on the same spot inside 350 ms is taken as a double tap, and ignored
    }
    for (let i = 0; i < 5; i++) {
      await expect(page.locator('.fc-opt').last()).toBeInViewport({ ratio: 1 });
      expect(await small(page)).toEqual([]);
      await option(page, cards.get(sets[0][i])!.en).tap();
      await expect(page.locator('.fc-res')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: /Next card/ })).toBeInViewport({ ratio: 1 });
      expect(await noSideways(page)).toBe(0);
      await page.getByRole('button', { name: /Next card/ }).tap();
    }
    await expect(page.locator('.fc-done')).toContainText('You went over 5 new verb forms');
    await page.context().close();
  });

  test('word progress is the same before and after a verb review', async ({ page }) => {
    const raw = JSON.stringify({ v: 1, cards: { 'قَالَ|V': { box: 4, due: 1 } }, startedAt: 1, myWords: {} });
    await seed(page, WORDS, raw);
    await page.goto('/flashcards/verbs/review/');
    await pastMeets(page);
    await page.locator('.fc-opt').first().click();
    expect(await saved(page)).not.toBeNull();
    expect(await page.evaluate(k => localStorage.getItem(k), WORDS)).toBe(raw);
  });

  test('blocked storage still works and says so; no file means a plain message', async ({ page, browser }) => {
    await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError'); }; });
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.fc-status')).toContainText('will not stay');
    await pastMeets(page);
    await page.locator('.fc-opt').first().click();
    await expect(page.locator('.fc-res')).toBeVisible();
    const other = await browser.newPage();
    await other.route('**/data/flashcards/verbs/*.json', r => r.abort());
    await other.goto('/flashcards/verbs/review/');
    await expect(other.getByRole('alert')).toContainText('did not load');
    await expect(other.locator('.sv-top a')).toHaveAttribute('href', '/flashcards/verbs/'); // still a way back
    await other.close();
  });

  test('axe: a new form, the front, the back after a pick, and a flip back', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.fc-face.meet')).toBeVisible();
    expect(await scan(page)).toEqual([]);
    await pastMeets(page);
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect(await scan(page)).toEqual([]);
    await page.locator('.fc-opt').first().click();
    await page.waitForTimeout(400);
    expect(await scan(page)).toEqual([]);
    await page.locator('details.sv-more summary').click();
    expect(await scan(page)).toEqual([]);
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(verbs({ [sets[0][3]]: { box: 3, due: 1, seen: 1 } }))]);
    await page.reload();
    await page.getByRole('button', { name: /Turn over/ }).click();
    await page.waitForTimeout(400);
    expect(await scan(page)).toEqual([]);
  });
});

const all = sets.flat();
const known = (n: number) => Object.fromEntries(all.slice(0, n).map(k => [k, { box: 4, due: Date.now() + FAR, seen: 1 }]));

test.describe('Verb home', () => {
  test('a first visit: Set 1, when to start, the table and the shares from the data', async ({ page }) => {
    await page.goto('/flashcards/verbs/');
    await expect(page.getByRole('heading', { name: 'Start with Set 1' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('5 new forms, about 3 minutes.');
    await expect(page.locator('#today')).toContainText('You meet the forms, then you are asked about them.');
    await expect(page.locator('#start-at')).toBeHidden(); // behind "Used the verb cards on another device?"
    await expect(page.locator('.fc-week')).toHaveCount(0);
    await expect(page.locator('#when-to-start')).toContainText('Good to start after word Set 4');
    await expect(page.locator('#known')).toBeHidden();
    const used = all.reduce((t, k) => t + cards.get(k)!.count, 0);
    await expect(page.locator('main')).toContainText(`All 10 sets make up ${((100 * used) / 19356).toFixed(1)}% of the verbs in the Quran`);
    await expect(page.locator('.fc-tiles a')).toHaveCount(10);
    const they = all.filter(k => k.endsWith('|PERF|3MP')).length;
    await expect(page.locator('[data-form="PERF|3MP"] small')).toHaveText(`0 of ${they}`);
    const boxes = await page.locator('.fc-map [data-form] small').allTextContents();
    expect(boxes.reduce((t, s) => t + Number(s.split(' of ')[1]), 0)).toBe(200 - 8 - 1); // 8 done to someone, one "you two"
    await page.getByRole('link', { name: 'Start Set 1' }).click();
    await expect(page.locator('.sv-top')).toContainText('5 forms to go');
  });

  test('a returning learner: what is due, what they know, the table and the tiles', async ({ page }) => {
    const c = known(47);
    c[all[0]] = { box: 4, due: Date.now() - 5, seen: 1 };
    await seed(page, KEY, verbs(c));
    await page.goto('/flashcards/verbs/');
    await expect(page.locator('#known')).toContainText('You know 47 verb forms. They make up about');
    await expect(page.getByRole('heading', { name: '1 verb form due today' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('1 to go over, then 5 new from Set 3');
    await expect(page.locator('#today + .fc-week li')).toHaveCount(7);
    await expect(page.locator('.fc-week li.today')).toHaveText(/Today\s*1/);
    await expect(page.locator('.fc-week')).toContainText('Forms that come back for review each day. New forms come after them.');
    await expect(page.locator('#when-to-start')).toBeHidden();
    const says = all.filter(k => k.endsWith('|IMPF|3MP')), got = all.slice(0, 47).filter(k => k.endsWith('|IMPF|3MP'));
    await expect(page.locator('[data-form="IMPF|3MP"] small')).toHaveText(`${got.length} of ${says.length}`);
    await expect(page.locator('.fc-tiles [data-set="1"]')).toContainText('Done');
    await expect(page.locator('.fc-tiles [data-set="3"]')).toContainText('7 of 20 known');
    await expect(page.locator('.fc-tiles [aria-current]')).toHaveAttribute('data-set', '3');
  });

  test('nothing due: says when the next review is', async ({ page }) => {
    await seed(page, KEY, verbs(Object.fromEntries(all.map(k => [k, { box: 4, due: Date.now() + 86_400_000, seen: 1 }]))));
    await page.goto('/flashcards/verbs/');
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('Nothing is due. Your next review is tomorrow: 200 verb forms.');
    await expect(page.locator('.fc-week li.today.ok')).toContainText('nothing left');
  });

  test('forms being learned are named before any is known', async ({ page }) => {
    await seed(page, KEY, verbs(Object.fromEntries(sets[0].slice(0, 3).map(k => [k, { box: 2, due: Date.now() + FAR, seen: 1 }]))));
    await page.goto('/flashcards/verbs/');
    await expect(page.locator('#known')).toHaveText('3 verb forms are being learned. A form counts as known after three right answers spread over four days.');
  });

  test('Start at Set 3 puts Sets 1 and 2 into light review and starts at Set 3', async ({ page }) => {
    await page.goto('/flashcards/verbs/');
    await page.getByText('Used the verb cards on another device?').click();
    await page.getByLabel('Start at').selectOption('3');
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    await expect(page).toHaveURL(/\/flashcards\/verbs\/review\/\?start=3$/);
    expect(await formOn(page)).toBe(arOf(sets[2][0]));
    expect(Object.values((await saved(page)).cards).map((c: any) => c.box)).toEqual(Array(40).fill(3));
  });

  test('the hint to start goes once the verbs of Set 1 are met as words', async ({ page }) => {
    const met = Object.fromEntries(sets[0].map(k => [k.split('|').slice(0, 2).join('|'), { box: 2, due: Date.now() + FAR }]));
    await seed(page, WORDS, { v: 1, cards: met, startedAt: 1, myWords: {} });
    await page.goto('/flashcards/verbs/');
    await expect(page.locator('#when-to-start')).toBeHidden();
  });

  test('without JavaScript the sets and their forms can be read', async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto('/flashcards/verbs/');
    await expect(page.locator('.fc-tiles a:visible')).toHaveCount(10);
    await expect(page.locator('.fc-start')).toBeHidden();
    await page.locator('.fc-tiles a').nth(4).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Verb Set 5');
    expect((await page.locator('.fc-words .ar').allTextContents())).toEqual(sets[4].map(k => cards.get(k)!.ar));
    expect(await page.locator('.fc-words b').allTextContents()).toEqual(sets[4].map(k => cards.get(k)!.en));
    await expect(page.getByRole('link', { name: 'Start this set' })).toHaveAttribute('href', '/flashcards/verbs/review/?set=5');
    await page.context().close();
  });

  test('on a phone: nothing sideways, targets 44 px; axe on the home and a set page', async ({ page }) => {
    for (const url of ['/flashcards/verbs/', '/flashcards/verbs/set-1/', '/flashcards/verbs/set-9/']) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(url);
      expect(await noSideways(page), url).toBe(0);
      expect(await small(page), url).toEqual([]);
      expect(await scan(page), url).toEqual([]);
      await page.setViewportSize({ width: 1440, height: 900 });
      expect(await scan(page), url).toEqual([]);
    }
  });
});

test.describe('Verbs across the site', () => {
  test('Words | Verbs goes both ways', async ({ page }) => {
    await page.goto('/flashcards/');
    const nav = page.getByRole('navigation', { name: 'Flashcard decks' });
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Words');
    await nav.getByRole('link', { name: 'Verbs' }).click();
    await expect(page).toHaveURL(/\/flashcards\/verbs\/$/);
    await expect(nav.locator('[aria-current="page"]')).toHaveText('Verbs');
    await expect(page.locator('nav a[href="/flashcards/"][aria-current="page"]')).toHaveCount(1); // the site menu
  });

  for (const [name, w, v, text, href] of [
    ['words only', 2, 0, '2 flashcard words are due today', '/flashcards/review/'],
    ['verbs only', 0, 1, '1 verb form is due today', '/flashcards/verbs/review/'],
    ['both', 1, 4, '1 word and 4 verb forms are due today', '/flashcards/'],
  ] as const) test(`the home line: ${name}`, async ({ page }) => {
    const due = (keys: string[]) => Object.fromEntries(keys.map(k => [k, { box: 2, due: 1 }]));
    if (w) await seed(page, WORDS, { v: 1, cards: due(['قَالَ|V', 'كَانَ|V'].slice(0, w)), startedAt: 1, myWords: {} });
    if (v) await seed(page, KEY, verbs(due(sets[0].slice(0, v))));
    await page.goto('/');
    await expect(page.locator('#fc-due a')).toHaveText(text);
    await expect(page.locator('#fc-due a')).toHaveAttribute('href', href);
  });

  test('nothing due, no home line; the privacy page names verb forms', async ({ page }) => {
    await seed(page, KEY, verbs(known(3)));
    await page.goto('/');
    await expect(page.locator('#fc-due')).toBeHidden();
    await page.goto('/privacy/');
    await expect(page.locator('main')).toContainText('which words and verb forms you have started');
  });
});

test('end to end: start on the home page, finish, and come back the next day', async ({ page }) => {
  const raw = JSON.stringify({ v: 1, cards: { 'قَالَ|V': { box: 4, due: 4e12 } }, startedAt: 1, myWords: {} });
  await seed(page, WORDS, raw);
  await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
  const answer = async (list: string[], left: number) => {
    for (const k of list) {
      await expect(page.locator('.sv-top')).toContainText(new RegExp(`(?<!\\d)${left--} forms? to go`));
      await pastMeets(page);
      expect(await formOn(page)).toBe(arOf(k));
      const turn = page.getByRole('button', { name: /Turn over/ });
      if (await turn.isVisible()) { await turn.click(); await page.getByRole('button', { name: /I knew it/ }).click(); continue; }
      await option(page, cards.get(k)!.en).click();
      await page.getByRole('button', { name: /Next card/ }).click();
    }
  };
  await page.goto('/flashcards/verbs/');
  await page.getByRole('link', { name: 'Start Set 1' }).click();
  await answer(sets[0].slice(0, 2), 5);
  await page.reload();
  await answer(sets[0].slice(2, 3), 3);
  // Left before the end: the home page says what is left and offers to finish.
  await page.goto('/flashcards/verbs/');
  await expect(page.getByRole('heading', { name: '2 verb forms left for today' })).toBeVisible();
  await expect(page.locator('#today')).toContainText('You stopped before the end: 2 are not answered yet. About 1 minute.');
  await page.getByRole('link', { name: 'Finish today’s review' }).click();
  await answer(sets[0].slice(3, 5), 2);
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to Verbs' }).click();
  await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible(); // no more new forms today
  await expect(page.locator('#today')).toContainText('Your next review is tomorrow');

  await page.clock.setFixedTime(new Date('2027-01-06T10:30:00'));
  await page.goto('/flashcards/verbs/');
  await expect(page.getByRole('heading', { name: '5 verb forms due today' })).toBeVisible();
  await expect(page.locator('#today')).toContainText('5 to go over, then 5 new from Set 1');
  await page.getByRole('link', { name: 'Start review' }).click();
  await expect(page.locator('.sv-top')).toContainText('10 forms to go');
  expect(await page.evaluate(k => localStorage.getItem(k), WORDS)).toBe(raw);
});

test.describe('Verb progress is safe', () => {
  test('an answer in one tab keeps what another tab saved', async ({ page, context }) => {
    await page.goto('/flashcards/verbs/review/?set=1');
    await pastMeets(page);
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    const other = await context.newPage();
    await other.goto('/flashcards/verbs/review/?set=2');
    await pastMeets(other);
    await other.locator('.fc-opt').first().click();
    await page.locator('.fc-opt').first().click();
    const c = (await saved(page)).cards;
    expect(Object.keys(c).sort()).toEqual([sets[0][0], sets[1][0]].sort());
  });

  for (const [name, value] of [['not JSON', '{oops'], ['a foreign shape', '[1,2]'], ['broken cards', '{"v":1,"cards":{"x":{"box":99},"y":null}}']] as const)
    test(`${name} in storage: every page still opens`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(e.message));
      await seed(page, KEY, value);
      await page.goto('/');
      await page.goto('/flashcards/verbs/');
      await expect(page.getByRole('heading', { name: 'Start with Set 1' })).toBeVisible();
      await page.goto('/flashcards/verbs/review/');
      await expect(page.locator('.sv-top')).toContainText('5 forms to go');
      expect(errors).toEqual([]);
    });

  test('a due card that is in no set is not counted on the verb home', async ({ page }) => {
    await seed(page, KEY, verbs({ 'x|V|PERF|3MS': { box: 2, due: 1, seen: 1 }, [sets[0][0]]: { box: 2, due: 1, seen: 1 } }));
    await page.goto('/flashcards/verbs/');
    await expect(page.getByRole('heading', { name: '1 verb form due today' })).toBeVisible();
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.sv-top')).toContainText('6 forms to go'); // 1 due, 5 new
  });

  test('storage that throws on every use: the home says so, Start at still opens the right set', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }));
    await page.goto('/flashcards/verbs/');
    await expect(page.locator('#today')).toContainText('will not stay');
    await page.getByText('Used the verb cards on another device?').click();
    await page.getByLabel('Start at').selectOption('3');
    await page.getByRole('button', { name: 'Start', exact: true }).click();
    expect(await formOn(page)).toBe(arOf(sets[2][0]));
  });

  test('saving that stops working halfway: the review says so and goes on', async ({ page }) => {
    await page.goto('/flashcards/verbs/review/');
    await pastMeets(page);
    await option(page, cards.get(sets[0][0])!.en).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await option(page, cards.get(sets[0][1])!.en).click();
    await expect(page.locator('.fc-status')).toContainText('will not stay');
    await page.getByRole('button', { name: /Next card/ }).click();
    await expect(page.locator('.fc-status')).toContainText('will not stay');
    await expect(page.locator('.sv-top')).toContainText('3 forms to go');
    expect(Object.keys((await saved(page)).cards)).toHaveLength(1);
  });

  test('one set file does not load: the rest run, and the end says what is missing', async ({ page }) => {
    await seed(page, KEY, verbs({ ...known(200), [sets[0][0]]: { box: 1, due: 1, seen: 1 }, [sets[4][0]]: { box: 1, due: 1, seen: 1 } }));
    await page.route('**/verbs/set-5.json', r => r.abort());
    await page.goto('/flashcards/verbs/review/');
    await expect(page.locator('.sv-top')).toContainText('1 form to go');
    await option(page, cards.get(sets[0][0])!.en).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    await expect(page.locator('.fc-done')).toContainText('1 verb form did not load');
    expect((await saved(page)).cards[sets[4][0]].box).toBe(1);
  });

  test('set pages: total uses and share are those of their 20 cards', async ({ page }) => {
    for (const n of [1, 6, 10]) {
      const uses = sets[n - 1].reduce((t, k) => t + cards.get(k)!.count, 0);
      await page.goto(`/flashcards/verbs/set-${n}/`);
      await expect(page.locator('main')).toContainText(`20 forms that appear ${uses.toLocaleString('en-US')} times in the Quran: ${((100 * uses) / 19356).toFixed(1)}%`);
    }
  });

  test('set pages: a key for the lines under the letters, naming only the marks on the page', async ({ page }) => {
    const lines = { front: 'solid line: a front letter', end: 'dotted line: an ending', attached: 'dashed line: a joined word' };
    const seen = new Set<string>();
    for (let n = 1; n <= sets.length; n++) {
      const roles = new Set(sets[n - 1].flatMap(k => cards.get(k)!.parts.map(p => p.role)));
      const sig = Object.keys(lines).map(r => (roles.has(r) ? 1 : 0)).join('');
      if (seen.has(sig)) continue; // one page for each mix of marks
      seen.add(sig);
      await page.goto(`/flashcards/verbs/set-${n}/`);
      await expect(page.locator('.fc-groups')).toHaveText('New forms come five at a time: you see them first, then you are asked.');
      for (const [role, text] of Object.entries(lines)) {
        if (roles.has(role)) await expect(page.locator('.fc-key'), `Set ${n}`).toContainText(text);
        else await expect(page.locator('.fc-key'), `Set ${n}`).not.toContainText(text);
      }
      await expect(page.locator(`.fc-key .p-front, .fc-key .p-end, .fc-key .p-attached`)).toHaveCount([...roles].filter(r => r in lines).length);
    }
    expect(seen.size).toBeGreaterThan(0);
  });
});
