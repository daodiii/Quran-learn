// tests/flashcards.spec.ts: Quran word flashcards (docs/superpowers/specs/2026-12-13-flashcards-design.md).
import { test, expect, type Locator, type Page } from '@playwright/test';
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
/** New words are shown first, five at a time: goes past them to the next question. */
/** Listen asks for the recitation of the verse (answered here, so no test plays sound from the network). */
const listens = async (page: Page, button: Locator) => {
  await page.route(/everyayah\.com/, r => r.fulfill({ status: 404, body: '' }));
  const asked = page.waitForRequest(/everyayah\.com\/.+\.mp3/);
  await button.click();
  await asked;
};
/** Which comes first on the page: the Today block or the bar. */
const firstOf = (page: Page) => page.evaluate(() =>
  document.getElementById('today')!.compareDocumentPosition(document.getElementById('meter')!) & Node.DOCUMENT_POSITION_FOLLOWING ? 'today' : 'bar');
const DAY = 86_400_000;
const pastMeets = async (page: Page) => {
  await page.locator('.fc-face, .fc-done').first().waitFor();
  while (await page.locator('.fc-face.meet').count()) await page.locator('#bar button').click();
};

test.describe('Flashcards home', () => {
  test('a first visit offers Set 1 and states the share of all 1,000 words', async ({ page }) => {
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: 'Start with Set 1' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Start Set 1' })).toHaveAttribute('href', '/flashcards/review/');
    await expect(page.locator('.fc-axis')).toContainText('All 50 sets: 89.2%');
    await expect(page.locator('#meter-h')).toContainText('32.8%');
    await expect(page.locator('#strip > div')).toHaveCount(6);
    await expect(page.locator('.fc-tiles a')).toHaveCount(50);
    await expect(page.locator('.fc-tiles a:visible')).toHaveCount(5);
    await expect(page.locator('.fc-nosave')).toHaveCount(0);
    expect(await page.locator('main').innerText()).not.toMatch(/66\.7|88\.3|200 words/);
    // A first visit: the Start block comes first and says what is coming.
    expect(await firstOf(page)).toBe('today');
    await expect(page.locator('#today')).toContainText('10 new words, about 5 minutes.');
    await expect(page.locator('#today')).toContainText('You meet the words five at a time, then you are asked about them.');
    await expect(page.locator('#start-at')).toBeHidden(); // behind "Used flashcards on another device?"
    await expect(page.locator('.fc-week')).toHaveCount(0);
    await expect(page.locator('#lg-learning')).toBeHidden();
  });

  test("Start at Set 5 puts Sets 1-4 into light review and goes to the review", async ({ page }) => {
    await page.goto('/flashcards/');
    await page.getByText('Used flashcards on another device?').click();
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
    await expect(page.locator('#strip')).toHaveAttribute('aria-label', /Stage 1: 17 of 100 words known/);
    await expect(page.locator('.fc-tiles [data-set="1"]')).toContainText('17 of 20 known');
    await expect(page.locator('.fc-tiles [aria-current]')).toHaveAttribute('data-set', '2');
    await expect(page.locator('#tab-1')).toContainText('17 / 100');
    await expect(page.locator('#meter-h')).toContainText('You know 17 words');
    // Home for a learner who has started: the bar, then today, then the week ahead.
    expect(await firstOf(page)).toBe('bar');
    await expect(page.locator('#today + .fc-week')).toHaveCount(1);
    await expect(page.locator('.fc-week li')).toHaveCount(7);
    await expect(page.locator('.fc-week li.today')).toHaveText(/Today\s*3/);
    // The 3 words that are not known yet show on the bar and in its line.
    await expect(page.locator('#meter-h')).toContainText('3 more are being learned.');
    await expect(page.locator('#lg-learning')).toBeVisible();
    await expect(page.locator('#strip')).toHaveAttribute('aria-label', /Stage 1: 17 of 100 words known, 3 being learned/);
    const stripe = await page.locator('#strip [data-stage="1"] .lr').boundingBox();
    const stage = await page.locator('#strip [data-stage="1"]').boundingBox();
    expect(stripe!.width / stage!.width).toBeCloseTo(0.03, 2);
    expect((stripe!.x - stage!.x) / stage!.width).toBeCloseTo(0.17, 2);
  });

  test('the bar is first before the page script runs, so the page does not jump', async ({ page }) => {
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, cards: { [sets[0][0]]: { box: 2, due: now + DAY } }, myWords: {} });
    await page.route('**/_astro/*.js', r => r.abort());
    await page.goto('/flashcards/');
    expect(await firstOf(page)).toBe('bar');
    await expect(page.getByRole('heading', { name: 'Start with Set 1' })).toBeVisible(); // the page script did not run
  });

  test('a review left before its end: what is left, and a button to finish it', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    const now = new Date('2027-01-05T10:00:00').getTime(), MIN = 60_000;
    await seed(page, { v: 1, startedAt: now - 5 * MIN, myWords: {}, cards: {
      [sets[0][0]]: { box: 2, due: now - 5 * MIN + DAY, seen: now - 5 * MIN },   // new today, right
      [sets[0][1]]: { box: 1, due: now + 6 * MIN, seen: now - 4 * MIN } } });    // new today, missed
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: '9 words left for today' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('You stopped before the end: 8 are not answered yet and 1 you missed. About 4 minutes.');
    await expect(page.locator('.fc-week li.today')).toHaveText(/Today\s*1/);
    await page.getByRole('link', { name: 'Finish today’s review' }).click();
    await expect(page.locator('.sv-top')).toContainText('9 words to go');
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText(cardData.get(sets[0][1])!.ar); // the missed word first
  });

  test('a sitting that ended a set is not "left": the next set offers the rest of the day’s new words', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    const now = new Date('2027-01-05T10:00:00').getTime(), MIN = 60_000;
    // Set 1 had 6 words left this morning; all 6 were answered right today, so the sitting came to its end.
    const cards = Object.fromEntries(sets[0].map((k, i) => [k, i < 14
      ? { box: 3, due: now + 2 * DAY, seen: now - 3 * DAY }
      : { box: 2, due: now - (20 - i) * MIN + DAY, seen: now - (20 - i) * MIN }]));
    await seed(page, { v: 1, startedAt: now - 5 * DAY, myWords: {}, cards });
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: '4 new words today' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('4 new words from Set 2. About 2 minutes.');
    await expect(page.locator('#today')).not.toContainText('You stopped');
    await expect(page.getByRole('link', { name: 'Start review' })).toBeVisible();
    // One of the four answered, then back home: now a review of Set 2 was begun and left.
    cards[sets[1][0]] = { box: 2, due: now + DAY, seen: now - MIN };
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ v: 1, startedAt: now - 5 * DAY, myWords: {}, cards })] as const);
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: '3 words left for today' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('You stopped before the end: 3 are not answered yet.');
  });

  test('nothing due: when the next review is and how many words, and a tick on today', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00'));
    const now = new Date('2027-01-05T10:00:00').getTime();
    const cards = Object.fromEntries(sets[0].slice(0, 10).map(k => [k, { box: 2, due: now - 3_600_000 + DAY, seen: now - 3_600_000 }]));
    await seed(page, { v: 1, startedAt: now - 3_600_000, myWords: {}, cards });
    await page.goto('/flashcards/');
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeVisible();
    await expect(page.locator('#today')).toContainText('Nothing is due. Your next review is tomorrow: 10 words.');
    await expect(page.getByRole('link', { name: 'Look at Set 1' })).toHaveAttribute('href', '/flashcards/set-1/');
    await expect(page.locator('.fc-week li.today.ok')).toContainText('nothing left');
    await expect(page.locator('.fc-week li').nth(1)).toHaveText(/Wed\s*10/);
    await expect(page.locator('#meter-h')).toHaveText('10 words are being learned. A word counts as known after three right answers spread over four days.');
  });

  test('blocked storage still offers Start and says progress will not stay', async ({ page }) => {
    await block(page);
    await page.goto('/flashcards/');
    await expect(page.getByRole('link', { name: 'Start Set 1' })).toBeVisible();
    await expect(page.locator('.fc-nosave')).toContainText('will not stay');
  });

  test('the page opens at the learner’s stage; the stages work by click and by arrow keys', async ({ page }) => {
    const now = Date.now();
    const cards = Object.fromEntries(sets.slice(0, 12).flat().map(k => [k, { box: 5, due: now + 9e8 }]));
    await seed(page, { v: 1, startedAt: now, cards, myWords: {} });
    await page.goto('/flashcards/');
    await expect(page.locator('#tab-3')).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.fc-tiles a:visible')).toHaveCount(10);
    await expect(page.locator('#tab-1')).toContainText('Done');
    await page.locator('#tab-5').click();
    await expect(page.getByRole('heading', { name: 'Sets 31 to 40' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sets 11 to 20' })).toBeHidden();
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tab-6')).toBeFocused();
    await expect(page.locator('.fc-tiles a:visible').last()).toHaveAttribute('href', '/flashcards/set-50/');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('#tab-1')).toHaveAttribute('aria-selected', 'true');
  });

  test('without JavaScript every set can be reached', async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto('/flashcards/');
    await expect(page.locator('.fc-tiles a:visible')).toHaveCount(50);
    await expect(page.locator('.fc-tabs')).toBeHidden();
    await page.context().close();
  });

  test('no sideways scroll on a phone, and every target is 44 px high', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/flashcards/');
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
    const small = await page.locator('main a:visible, main button:visible, main select:visible').evaluateAll(e => e.filter(x => x.getBoundingClientRect().height < 44).map(x => x.textContent));
    expect(small).toEqual([]);
  });
});

const cardData = new Map<string, { k: string; ar: string; gloss: string; twin: boolean; ayah: { at: number; from: number; words: string[]; en: string[] } }>();
for (let n = 1; n <= sets.length; n++) for (const c of JSON.parse(readFileSync(`public/data/flashcards/set-${n}.json`, 'utf8')).cards) cardData.set(c.k, c);
const gloss = (k: string) => cardData.get(k)!.gloss;

test.describe('Flashcards review', () => {
  test('the study view has no site menu: a way back, the card and one bar', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-face')).toBeVisible();
    await expect(page.locator('header, footer, #cookie-banner')).toHaveCount(0);
    await expect(page.locator('.sv-top a')).toHaveAttribute('href', '/flashcards/');
    await expect(page.locator('#bar button')).toHaveCount(1);
  });

  test('a first review shows five new words, each with its meaning and its verse, before it asks', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await expect(page.locator('.sv-top')).toContainText('10 words to go');
    const meet = page.locator('.fc-face.meet');
    await listens(page, meet.locator('.ayah-play'));
    for (let i = 0; i < 5; i++) {
      const c = cardData.get(sets[0][i])!;
      await expect(meet.locator('.fc-kind')).toHaveText(`New word · ${i + 1} of 5`);
      await expect(meet.locator('.fc-word')).toHaveText(c.ar);
      await expect(meet.locator('.fc-word')).toHaveAttribute('lang', 'ar');
      await expect(meet.locator('.fc-word')).toHaveAttribute('dir', 'rtl');
      await expect(meet.locator('.fc-det-m')).toHaveText(c.gloss);
      await expect(meet.locator('.ayah-play')).toHaveAttribute('data-audio-src', /everyayah\.com/);
      await expect(page.locator('.fc-opt')).toHaveCount(0);
      await page.getByRole('button', { name: i < 4 ? /Next word/ : /Start the questions/ }).click();
    }
    expect(await saved(page)).toBeNull(); // meeting a word is not an answer
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText(cardData.get(sets[0][0])!.ar);
    await expect(page.locator('.sv-top')).toContainText('10 words to go');
  });

  test('the right pick turns the card: the back takes the place of the answers, with the word beside its meaning', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await pastMeets(page);
    await expect(page.locator('.fc-kind')).toHaveText('Pick the meaning');
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    await page.locator('.fc-opt', { hasText: gloss(sets[0][0]) }).click();
    await expect(page.locator('.fc-res')).toHaveText('Correct');
    await expect(page.locator('.fc-opt')).toHaveCount(0);
    const back = page.locator('.fc-face.back');
    await expect(back.locator('.fc-det-m')).toHaveText(gloss(sets[0][0]));
    await expect(back.locator('.fc-vtop .ar')).toHaveText(cardData.get(sets[0][0])!.ar);
    await expect(back.locator('.ayah-play')).toHaveAttribute('data-audio-src', /everyayah\.com/);
    await listens(page, back.locator('.ayah-play'));
    expect((await saved(page)).cards[sets[0][0]].box).toBe(2);
    await expect(page.locator('.sv-top')).toContainText('9 words to go');
    await page.getByRole('button', { name: /Next card/ }).click();
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText(cardData.get(sets[0][1])!.ar);
  });

  test('a wrong pick shows the right answer, sends the word to box 1 and says it comes back', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await pastMeets(page);
    const wrong = (await page.locator('.fc-ot').allTextContents()).find(t => t !== gloss(sets[0][0]))!;
    await page.locator('.fc-opt', { hasText: wrong }).click();
    await expect(page.locator('.fc-res')).toHaveText(`Not quite. You picked “${wrong}”.`);
    await expect(page.locator('.fc-face.back .fc-det-m')).toHaveText(gloss(sets[0][0]));
    await expect(page.locator('#bar')).toContainText('This word comes back in a moment.');
    await expect(page.locator('#say')).toHaveText(`Not quite. It means ${gloss(sets[0][0])}. This word comes back in a moment.`);
    expect((await saved(page)).cards[sets[0][0]].box).toBe(1);
    await expect(page.locator('.sv-top')).toContainText('10 words to go'); // not done until it is right once
  });

  test('a missed word comes back in the same sitting, its answers in a new order, until it is right once', async ({ page }) => {
    const now = Date.now(), [a, b] = sets[0];
    const cards = Object.fromEntries(sets.flat().map(k => [k, { box: 5, due: now + 9e8, seen: 1 }]));
    cards[a] = { box: 2, due: now - 2000, seen: 1 }; cards[b] = { box: 2, due: now - 1000, seen: 1 };
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.sv-top')).toContainText('2 words to go');
    const word = page.locator('.fc-face.front .fc-word');
    await expect(word).toHaveText(cardData.get(a)!.ar);
    const first = await page.locator('.fc-ot').allTextContents();
    await page.locator('.fc-opt', { hasText: first.find(t => t !== gloss(a))! }).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    await expect(word).toHaveText(cardData.get(b)!.ar);
    await page.locator('.fc-opt', { hasText: gloss(b) }).click();
    await expect(page.locator('.sv-top')).toContainText('1 word to go');
    await page.getByRole('button', { name: /Next card/ }).click();

    await expect(word).toHaveText(cardData.get(a)!.ar);
    await expect(page.locator('.fc-kind')).toHaveText('Again · pick the meaning');
    const second = await page.locator('.fc-ot').allTextContents();
    expect([...second].sort()).toEqual([...first].sort());
    expect(second.indexOf(gloss(a))).not.toBe(first.indexOf(gloss(a)));
    await page.locator('.fc-opt', { hasText: gloss(a) }).click();
    const s = await saved(page);
    expect(s.cards[a].box).toBe(2); // missed, then right: due tomorrow
    expect(s.cards[a].due).toBeGreaterThan(now + 23 * 3_600_000);
    expect(s.cards[b].box).toBe(3);
    await page.getByRole('button', { name: /Next card/ }).click();

    const done = page.locator('.fc-done');
    await expect(done).toContainText('You went over 2 words. 1 moved up. 1 needed a second try and was right in the end.');
    await expect(done.getByRole('heading', { name: 'The one that needed a second try' })).toBeVisible();
    await expect(done.locator('.sv-list li')).toHaveText([new RegExp(gloss(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))]);
    await expect(done.locator('.sv-list .ar')).toHaveText(cardData.get(a)!.ar);
  });

  test('a double click answers nothing: not on "Turn over", not on the card, not on "Next card"', async ({ page }) => {
    const now = Date.now();
    const before = { [sets[0][0]]: { box: 3, due: now - 3000, seen: 1 }, [sets[0][1]]: { box: 5, due: now - 2000, seen: 1 },
      [sets[0][2]]: { box: 2, due: now - 1000, seen: 1 }, [sets[0][3]]: { box: 2, due: now - 500, seen: 1 },
      [sets[0][4]]: { box: 3, due: now - 400, seen: 1 } };
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: before });
    await page.goto('/flashcards/review/');
    // "Not yet" and "I knew it" come up where "Turn over" was: the second click of a double click lands on one of them.
    await page.getByRole('button', { name: /Turn over/ }).dblclick();
    await expect(page.locator('.fc-judge')).toBeVisible();
    await expect(page.locator('.fc-face.back .fc-det-m')).toHaveText(gloss(sets[0][0]));
    expect((await saved(page)).cards).toEqual(before);
    await page.getByRole('button', { name: /I knew it/ }).click(); // a single click still answers
    expect((await saved(page)).cards[sets[0][0]].box).toBe(4);
    await page.locator('.fc-face.front').dblclick(); // the card itself turns on a tap
    await expect(page.locator('.fc-face.back .fc-det-m')).toHaveText(gloss(sets[0][1]));
    expect((await saved(page)).cards[sets[0][1]].box).toBe(5);
    await page.getByRole('button', { name: /I knew it/ }).click();
    // An answer, then a double click on "Next card": the next question is asked and none of its answers is picked.
    await page.locator('.fc-opt', { hasText: gloss(sets[0][2]) }).click();
    await page.getByRole('button', { name: /Next card/ }).dblclick();
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText(cardData.get(sets[0][3])!.ar);
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect((await saved(page)).cards[sets[0][3]].box).toBe(2);
    // Two quick taps that the browser does not count as a double click (each is a click of its own), on the spot
    // where "Not yet" comes up: the second one answers nothing.
    await page.locator('.fc-opt', { hasText: gloss(sets[0][3]) }).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    const turn = (await page.getByRole('button', { name: /Turn over/ }).boundingBox())!;
    await page.waitForTimeout(600); // well clear of the click on "Next card"
    await page.mouse.click(turn.x + turn.width / 4, turn.y + turn.height / 2);
    await page.mouse.click(turn.x + turn.width / 4, turn.y + turn.height / 2);
    await expect(page.locator('.fc-judge')).toBeVisible();
    expect((await saved(page)).cards[sets[0][4]].box).toBe(3);
    await page.waitForTimeout(450);
    await page.mouse.click(turn.x + turn.width / 4, turn.y + turn.height / 2); // a tap after a moment does answer
    await expect.poll(async () => (await saved(page)).cards[sets[0][4]].box).toBe(1);
  });

  test('flip cards (box 3, and box 6 while there is no word audio): turn over, then judge', async ({ page }) => {
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: {
      [sets[0][0]]: { box: 3, due: now - 2000, seen: 1 }, [sets[0][1]]: { box: 6, due: now - 1000, seen: 1 } } });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-kind')).toHaveText('Do you know it?');
    await expect(page.locator('.fc-opt, .fc-judge')).toHaveCount(0);
    await page.getByRole('button', { name: /Turn over/ }).click();
    await expect(page.locator('.fc-face.back .fc-vtop .ar')).toHaveText(cardData.get(sets[0][0])!.ar); // the word stays in sight
    await page.getByRole('button', { name: /I knew it/ }).click();
    await expect(page.locator('.fc-kind')).toHaveText('Do you know it?');
    await page.locator('.fc-face.front').click(); // a tap on the card turns it
    await expect(page.locator('.fc-face.back .fc-det-m')).toHaveText(gloss(sets[0][1]));
    await page.getByRole('button', { name: /Not yet/ }).click();
    const s = await saved(page);
    expect(s.cards[sets[0][0]].box).toBe(4);
    expect(s.cards[sets[0][1]].box).toBe(1);
  });

  test('keyboard only: Space turns over, K judges, Space goes past new words, a number picks, Space moves on', async ({ page }) => {
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: { [sets[1][0]]: { box: 3, due: now - 1000, seen: 1 } } });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-kind')).toHaveText('Do you know it?');
    await page.keyboard.press('Space');
    await expect(page.locator('.fc-face.back')).toBeVisible();
    await page.keyboard.press('Space'); // a second Space must not answer
    expect((await saved(page)).cards[sets[1][0]].box).toBe(3);
    await page.keyboard.press('k');
    for (let i = 1; i <= 5; i++) {
      await expect(page.locator('.fc-kind')).toHaveText(`New word · ${i} of 5`);
      await page.keyboard.press('Space');
    }
    await expect(page.locator('.fc-kind')).toHaveText('Pick the meaning');
    await page.keyboard.press('Space'); // one Space too many after the new words must not pick an answer
    await page.keyboard.press('Enter');
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect((await saved(page)).cards[sets[0][0]]).toBeUndefined();
    await page.keyboard.press('2');
    await expect(page.locator('.fc-face.back')).toBeVisible();
    await page.keyboard.press('Space');
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText(cardData.get(sets[0][1])!.ar);
    const s = await saved(page);
    expect(s.cards[sets[1][0]].box).toBe(4);
    expect(s.cards[sets[0][0]]).toBeTruthy();
  });

  test('a reload mid-session keeps the answers given and the daily limit', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await pastMeets(page);
    for (const k of sets[0].slice(0, 2)) {
      await page.locator('.fc-opt', { hasText: gloss(k) }).click();
      await page.getByRole('button', { name: /Next card/ }).click();
    }
    await page.reload();
    await expect(page.locator('.sv-top')).toContainText('8 words to go');
    await expect(page.locator('.fc-face.meet .fc-word')).toHaveText(cardData.get(sets[0][2])!.ar);
    expect(Object.keys((await saved(page)).cards)).toHaveLength(2);
  });

  test('look-alike words show their ayah on the front', async ({ page }) => {
    const twins = [...cardData.values()].filter(c => c.twin);
    expect(twins.length).toBeGreaterThanOrEqual(6);
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: Object.fromEntries(sets[0].map(k => [k, { box: 5, due: now + 9e8, seen: 1 }])
      .concat([[twins[0].k, { box: 1, due: now - 1000, seen: 1 }]])) });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText(twins[0].ar);
    await expect(page.locator('.fc-face.front .fc-ayah mark.fc-hit')).toBeVisible();
  });

  test('Done for today after the last card', async ({ page }) => {
    const now = Date.now();
    const cards = Object.fromEntries(sets.flat().map(k => [k, { box: 5, due: now + 9e8, seen: 1 }]));
    cards[sets[0][0]] = { box: 4, due: now - 1000, seen: 1 };
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.sv-top')).toContainText('1 word to go');
    await page.getByRole('button', { name: /Turn over/ }).click();
    await page.getByRole('button', { name: /I knew it/ }).click();
    await expect(page.getByRole('heading', { name: 'Done for today' })).toBeFocused();
    await expect(page.locator('.fc-done')).toContainText('You went over 1 word. 1 moved up.');
    await expect(page.locator('.fc-done')).toContainText('89.2%');
    await expect(page.locator('#bar')).toBeHidden();
    await expect(page.getByRole('link', { name: 'Back to Flashcards' })).toHaveAttribute('href', '/flashcards/');
  });

  test('blocked storage: the review still works and says progress will not stay', async ({ page }) => {
    await block(page);
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-status')).toContainText('will not stay');
    await pastMeets(page);
    await page.locator('.fc-opt', { hasText: gloss(sets[0][0]) }).click();
    await expect(page.locator('.fc-res')).toHaveText('Correct');
    await expect(page.locator('.fc-status')).toContainText('will not stay');
  });

  test('Start at Set 5 with storage blocked still starts at Set 5', async ({ page }) => {
    await block(page);
    await page.goto('/flashcards/review/?start=5');
    await expect(page.locator('.fc-word')).toHaveText(cardData.get(sets[4][0])!.ar);
  });
});

test.describe('Flashcards set pages', () => {
  test('Set 5 opened directly shows its 20 words and starts them', async ({ page }) => {
    await page.goto('/flashcards/set-5/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Set 5');
    await expect(page.locator('.fc-words li')).toHaveCount(20);
    const shown = await page.locator('.fc-words li .ar').allTextContents();
    expect(shown).toEqual(sets[4].map(k => cardData.get(k)!.ar));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/flashcards\/set-5\/$/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Set 5/);
    await expect(page.locator('.fc-groups')).toHaveText('New words come five at a time: you see them first, then you are asked.');
    await page.getByRole('link', { name: 'Start this set' }).click();
    await expect(page).toHaveURL(/\/flashcards\/review\/\?set=5$/);
    await expect(page.locator('.fc-word')).toHaveText(cardData.get(sets[4][0])!.ar);
    await expect(page.locator('.sv-top a')).toHaveText(/Set 5/);
    await expect(page.locator('.sv-top a')).toHaveAttribute('href', '/flashcards/set-5/');
    await expect(page.locator('.sv-top')).toContainText('20 words to go');
  });

  test('the home page links to each set page', async ({ page }) => {
    await page.goto('/flashcards/');
    await page.locator('#tab-2').click();
    await page.locator('.fc-tiles a', { hasText: 'Set 10' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Set 10');
  });
});

test.describe('My words from the finder', () => {
  const layer = JSON.parse(readFileSync('public/data/finder-layer.json', 'utf8'));
  const finderRaw = (now: number) => JSON.stringify({ v: 1, words: [
    { k: 'قَالَ|V', box: 1, due: now - 1000, added: now - 5000 },
    { k: 'قَلَم|N', box: 0, due: now - 1000, added: now - 4000 },
    { k: 'phrase|bismillah', box: 0, due: now - 1000, added: now - 3000 },
  ] });
  const seedFinder = (page: Page, raw: string) =>
    page.addInitScript(v => { if (!sessionStorage.getItem('f')) { localStorage.setItem('qg-finder-words', v); sessionStorage.setItem('f', '1'); } }, raw);

  test('a visit brings finder words in, names what stays, and leaves the finder list alone', async ({ page }) => {
    const raw = finderRaw(Date.now());
    await seedFinder(page, raw);
    await page.goto('/flashcards/');
    const mine = page.locator('#mine');
    await expect(mine).toBeVisible();
    await expect(mine).toContainText('1 word you saved in the word finder. 1 due now.');
    await expect(mine).toContainText('1 word you saved is in Sets 1 to 50');
    await expect(mine).toContainText('1 saved item (phrases or word endings) stays in the word finder');
    expect(await page.evaluate(() => localStorage.getItem('qg-finder-words'))).toBe(raw);
    const s = await saved(page);
    expect(s.cards['قَالَ|V'].box).toBe(2);
    expect(s.myWords['قَلَم|N'].box).toBe(1);
    await page.reload();
    expect(Object.keys((await saved(page)).myWords)).toHaveLength(1);
  });

  test('a saved word outside the sets gets a card from the finder meanings', async ({ page }) => {
    await seedFinder(page, finderRaw(Date.now()));
    await page.goto('/flashcards/');
    await page.getByRole('link', { name: 'Go over My words' }).click();
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText('قَلَم');
    await expect(page.locator('.sv-top a')).toHaveText('Flashcards: My words');
    await page.locator('.fc-opt', { hasText: layer['قَلَم|N'].easy.split(': ')[0] }).click();
    await expect(page.locator('.fc-res')).toHaveText('Correct');
    await expect(page.locator('.fc-face.back')).toContainText('See it in the word finder');
    expect((await saved(page)).myWords['قَلَم|N'].box).toBe(2);
  });

  test('the finder My words panel links to Flashcards', async ({ page }) => {
    await seedFinder(page, finderRaw(Date.now()));
    await page.goto('/resources/find/#mine');
    await expect(page.getByRole('link', { name: 'Review these in Flashcards' })).toHaveAttribute('href', '/flashcards/');
  });
});

test.describe('Flashcards across the site', () => {
  test('the nav links to Flashcards and marks it on flashcard pages', async ({ page }) => {
    await page.goto('/flashcards/set-3/');
    const link = page.locator('nav a[href="/flashcards/"][aria-current="page"]');
    await expect(link).toHaveCount(1);
    await page.goto('/');
    await expect(page.locator('nav a[href="/flashcards/"]').first()).toBeAttached();
    await expect(page.locator('footer a[href="/flashcards/"]')).toHaveCount(1);
  });

  test('the home page shows a due line only when something is due', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#fc-due')).toBeHidden();
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: { [sets[0][0]]: { box: 2, due: now - 1000 }, [sets[0][1]]: { box: 2, due: now - 1000 } } });
    await page.goto('/');
    await expect(page.locator('#fc-due')).toBeVisible();
    await expect(page.locator('#fc-due a')).toHaveText('2 flashcard words are due today');
  });

  test('the privacy page names the flashcard progress', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.locator('main')).toContainText('Your flashcard progress');
  });
});

test.describe('Flashcards accessibility (axe, WCAG 2.1 AA, page content)', () => {
  const scan = async (page: Page) => {
    const { default: AxeBuilder } = await import('@axe-core/playwright');
    const r = await new AxeBuilder({ page }).include('main').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    return r.violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).join(', ')}`);
  };
  test('home', async ({ page }) => { await page.goto('/flashcards/'); expect(await scan(page)).toEqual([]); });
  test('home, for a learner who has started: the bar with words being learned, and the week ahead', async ({ page }) => {
    const now = Date.now();
    const cards = Object.fromEntries(sets[0].map((k, i) => [k, i < 8 ? { box: 5, due: now + 9e8, seen: 1 } : { box: 2, due: now + (i % 3) * DAY - 1000, seen: 1 }]));
    await seed(page, { v: 1, startedAt: now, cards, myWords: {} });
    await page.goto('/flashcards/');
    await expect(page.locator('.fc-week li')).toHaveCount(7);
    expect(await scan(page)).toEqual([]);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await scan(page)).toEqual([]);
    expect(await page.evaluate(() => { scrollTo(999, scrollY); return scrollX; })).toBe(0);
  });
  test('set page', async ({ page }) => { await page.goto('/flashcards/set-1/'); expect(await scan(page)).toEqual([]); });
  test('review: choice card, before and after picking', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-face.meet')).toBeVisible();
    expect(await scan(page)).toEqual([]); // a new word
    await pastMeets(page);
    await expect(page.locator('.fc-opt')).toHaveCount(4);
    expect(await scan(page)).toEqual([]);
    await page.locator('.fc-opt').nth(1).click(); // a wrong pick: the result and the line that it comes back
    await expect(page.locator('.fc-face.back')).toBeVisible();
    await page.waitForTimeout(400); // the turn
    expect(await scan(page)).toEqual([]);
  });
  test('review: the end of a sitting', async ({ page }) => {
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: { ...Object.fromEntries(sets[0].map(k => [k, { box: 5, due: now + 9e8, seen: 1 }])),
      [sets[0][0]]: { box: 2, due: now - 1000, seen: 1 }, [sets[1][0]]: { box: 2, due: now + 2 * 86_400_000, seen: 1 } } });
    await page.goto('/flashcards/review/?set=1');
    await page.locator('.fc-opt').filter({ hasNotText: gloss(sets[0][0]) }).first().click();
    await page.getByRole('button', { name: /Next card/ }).click();
    await page.locator('.fc-opt', { hasText: gloss(sets[0][0]) }).click();
    await page.getByRole('button', { name: /Next card/ }).click();
    await expect(page.locator('.fc-done .sv-list li')).toHaveCount(1);
    await expect(page.locator('.fc-week li')).toHaveCount(7);
    expect(await scan(page)).toEqual([]);
  });
  test('review: flip card back', async ({ page }) => {
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: { [sets[0][0]]: { box: 3, due: now - 1000, seen: 1 } } });
    await page.goto('/flashcards/review/');
    expect(await scan(page)).toEqual([]);
    await page.getByRole('button', { name: /Turn over/ }).click();
    await page.waitForTimeout(400); // the turn
    expect(await scan(page)).toEqual([]);
  });
});

test('with storage blocked by the browser, the home page and review still work', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } }));
  await page.goto('/flashcards/');
  await page.locator('#tab-2').click();
  await expect(page.getByRole('heading', { name: 'Sets 6 to 10' })).toBeVisible();
  await page.goto('/flashcards/review/');
  await expect(page.locator('.fc-word')).toHaveText(cardData.get(sets[0][0])!.ar);
  await pastMeets(page);
  await page.locator('.fc-opt', { hasText: gloss(sets[0][0]) }).click();
  await expect(page.locator('.fc-res')).toHaveText('Correct');
});

test.describe('Meanings under the example ayah', () => {
  test('every word on the back has its meaning, the card’s word is marked, and it fits a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: { [sets[0][1]]: { box: 3, due: now - 1000, seen: 1 } } });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-face.front .fc-wbw')).toHaveCount(0);
    await page.getByRole('button', { name: /Turn over/ }).click();
    const ayah = cardData.get(sets[0][1])!.ayah;
    await expect(page.locator('.fc-wbw small')).toHaveText(ayah.en);
    await expect(page.locator('.fc-wbw mark')).toHaveText(ayah.words[ayah.at - ayah.from]);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over).toBeLessThanOrEqual(0);
  });

  test('the front of a look-alike card shows the ayah without meanings', async ({ page }) => {
    const twin = [...cardData.values()].find(c => c.twin)!;
    const now = Date.now();
    await seed(page, { v: 1, startedAt: now, myWords: {}, cards: { [twin.k]: { box: 3, due: now - 1000, seen: 1 } } });
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-face.front .fc-ayah-ar')).toBeVisible();
    await expect(page.locator('.fc-face.front small')).toHaveCount(0);
  });
});

test.describe('Review fixes', () => {
  test('after picking, Enter on a link on the back does not skip the card', async ({ page }) => {
    await page.goto('/flashcards/review/');
    await pastMeets(page);
    await page.locator('.fc-opt').first().click();
    const link = page.locator('.fc-face.back a').first();
    await link.focus();
    await page.evaluate(() => document.activeElement!.addEventListener('click', e => e.preventDefault(), { once: true }));
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space'); // nor does Space on a link
    await expect(page.locator('.fc-face.back .fc-vtop .ar')).toHaveText(cardData.get(sets[0][0])!.ar);
    await expect(page.locator('.fc-opt')).toHaveCount(0);
  });

  test('an answer in one tab keeps what another tab saved', async ({ page, context }) => {
    await page.goto('/flashcards/review/?set=1');
    await pastMeets(page);
    const other = await context.newPage();
    await other.goto('/flashcards/review/?set=2');
    await pastMeets(other);
    await other.locator('.fc-opt').first().click();
    await page.locator('.fc-opt').first().click();
    const s = await saved(page);
    expect(s.cards[sets[1][0]]).toBeTruthy();
    expect(s.cards[sets[0][0]]).toBeTruthy();
  });

  test('the review page brings in finder words without a home visit', async ({ page }) => {
    const now = Date.now();
    await page.addInitScript(v => { if (!sessionStorage.getItem('f')) { localStorage.setItem('qg-finder-words', v); sessionStorage.setItem('f', '1'); } },
      JSON.stringify({ v: 1, words: [{ k: 'قَلَم|N', box: 0, due: now - 1000, added: now - 4000 }] }));
    await page.goto('/flashcards/review/');
    await expect(page.locator('.fc-face.front .fc-word')).toHaveText('قَلَم');
  });
});

test('a first review loads only the sets it needs', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', r => { const m = r.url().match(/\/flashcards\/(set-\d+)\.json/); if (m) asked.push(m[1]); });
  await page.goto('/flashcards/review/');
  await pastMeets(page);
  await expect(page.locator('.fc-opt')).toHaveCount(4);
  expect(asked.sort()).toEqual(['set-1', 'set-2', 'set-3']);
});

test('a word from a late set can be reviewed', async ({ page }) => {
  const now = Date.now();
  await seed(page, { v: 1, startedAt: now, cards: { [sets[41][0]]: { box: 1, due: now - 1000, seen: 1 } }, myWords: {} });
  await page.goto('/flashcards/review/');
  await expect(page.locator('.fc-face.front .fc-word')).toHaveText(cardData.get(sets[41][0])!.ar);
  await expect(page.locator('.fc-opt')).toHaveCount(4);
});

test('one word from a late set does not bring late-set choices into Set 1', async ({ page }) => {
  const now = Date.now(), asked: string[] = [];
  page.on('request', r => { const m = r.url().match(/\/flashcards\/(set-\d+)\.json/); if (m) asked.push(m[1]); });
  await seed(page, { v: 1, startedAt: now, cards: { [sets[46][0]]: { box: 2, due: now + 86_400_000 } }, myWords: {} });
  await page.goto('/flashcards/review/');
  await pastMeets(page);
  await expect(page.locator('.fc-opt')).toHaveCount(4);
  expect(asked.sort()).toEqual(['set-1', 'set-2', 'set-3']);
});

test('one set file that does not load does not stop the review', async ({ page }) => {
  const now = Date.now();
  await page.route('**/data/flashcards/set-42.json', r => r.abort());
  await seed(page, { v: 1, startedAt: now, cards: { [sets[41][0]]: { box: 1, due: now - 1000, seen: 1 } }, myWords: {} });
  await page.goto('/flashcards/review/');
  await pastMeets(page);
  await expect(page.locator('.fc-opt')).toHaveCount(4);
  await page.goto('/flashcards/review/?set=42');
  await expect(page.getByRole('alert')).toContainText('did not load');
  await expect(page.locator('.sv-top a')).toHaveAttribute('href', '/flashcards/set-42/'); // still a way back
});

test('Alt+Left on a stage tab is left to the browser', async ({ page }) => {
  await page.goto('/flashcards/');
  const tabs = page.getByRole('tab');
  await tabs.nth(2).click();
  const stopped = await tabs.nth(2).evaluate(t => !t.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true })));
  expect(stopped).toBe(false);
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
});

test('if the finder meanings fail to load, set cards still run', async ({ page }) => {
  const now = Date.now();
  await page.route('**/data/finder-layer.json', r => r.abort());
  await seed(page, { v: 1, startedAt: now, cards: { [sets[0][0]]: { box: 3, due: now - 1000, seen: 1 } }, myWords: { 'قَلَم|N': { box: 1, due: now - 1000 } } });
  await page.goto('/flashcards/review/');
  await expect(page.getByRole('button', { name: /Turn over/ })).toBeVisible();
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('on a phone the cookie notice does not cover the review answers', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/flashcards/review/');
  await pastMeets(page);
  await expect(page.locator('.fc-opt')).toHaveCount(4);
  await page.waitForTimeout(1200); // the notice fades in about 450 ms after load
  const notice = page.locator('#cookie-banner');
  const box = (await notice.isVisible()) ? await notice.boundingBox() : null;
  for (const opt of await page.locator('.fc-opt').all()) {
    const o = (await opt.boundingBox())!;
    const overlaps = !!box && o.x < box.x + box.width && box.x < o.x + o.width && o.y < box.y + box.height && box.y < o.y + o.height;
    expect(overlaps).toBe(false);
  }
  // The notice still shows on the flashcards home page until it is answered.
  await page.goto('/flashcards/');
  await expect(notice).toBeVisible();
});
