// The stream in a browser, with two projects in it: what it holds, what works it off, and what stands beside it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { card, control, here, open, page, saidIn, say, section, titles, toView } from './browser.mjs';

const INN = 'Inn';
const BUTTON = 'Which order button?';
const HOME = 'Home page';
const MENU = 'The menu page loads twice as fast';
const WALL = 'Working on: Harbor wall';
const ALL = [BUTTON, INN, WALL, 'Which bell rings when the inn door opens?', 'Which maple color?', MENU, 'Five trees', HOME];
const judge = async (title, verdict) => {
  const saved = page.waitForResponse('**/comments');
  await card(title).getByLabel(verdict, { exact: true }).click();
  await saved;
};

test('the stream holds everything, held-up work first and then the newest, and one project alone', async () => {
  assert.deepEqual(await titles(), ALL);
  assert.equal(await card(INN).locator('.by b').textContent(), 'Sample game');
  assert.match(await card(BUTTON).locator('.by').textContent(), /Work waits/);
  assert.equal(await control('All').locator('.count').textContent(), '6');
  const color = (title) => card(title).locator('.by b').evaluate((node) => getComputedStyle(node, '::before').backgroundColor);
  assert.notEqual(await color(INN), await color(HOME));
  await control('Sample website').click();
  assert.deepEqual(await titles(), [BUTTON, MENU, HOME]);
  assert.equal(await page.locator('.by b').count(), 0);
  assert.deepEqual(await page.locator('#links a').allTextContents(), ['Wiki', 'Live site']);
  assert.equal(await page.locator('#links a').first().getAttribute('rel'), 'noopener noreferrer');
  await page.reload();
  await page.waitForSelector('article');
  assert.deepEqual(await titles(), [BUTTON, MENU, HOME]);
});

test('a second tab holds what needs an answer alone', async () => {
  await page.locator('#tab-needs').click();
  assert.deepEqual(await titles(), ALL.filter((title) => title !== WALL && title !== MENU));
  await judge(INN, 'Like');
  assert.equal(await page.locator('#tab-needs').textContent(), 'Needs you, 5');
  assert.equal(await page.title(), '(5) Studio');
});

test('news leaves with a like, and by itself once it is scrolled past, and needs no agent', async () => {
  await judge(MENU, 'Like');
  assert.equal(await card(MENU).count(), 0);
  await toView(card(WALL));
  const seen = page.waitForRequest((request) => request.url().endsWith('/comments') && request.postDataJSON().verdict === 'seen');
  await page.waitForFunction((title) => [...document.querySelectorAll('article[aria-current=true] h2')].some((node) => node.textContent === title), WALL);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 700);
  assert.ok((await seen).postDataJSON().post.startsWith('sample-game/'));
  await page.reload();
  await page.waitForSelector('article');
  assert.deepEqual(await titles(), ALL.filter((title) => title !== WALL && title !== MENU));
  assert.match(await section('Being made').textContent(), /Harbor wall/);
  assert.match(saidIn('Sample game'), /no new comments/);
});

test('a verdict reaches its own project alone, and nothing on the page jumps', async () => {
  await toView(card('Five trees'));
  const before = (await card(MENU).boundingBox()).y;
  await judge('Five trees', 'Like');
  assert.equal(await card('Five trees').count(), 0);
  assert.equal((await card(MENU).boundingBox()).y, before);
  await toView(card(HOME));
  await judge(HOME, 'Needs work');
  const [game, website] = [saidIn('Sample game'), saidIn('Sample website')];
  assert.match(game, /Five trees, .*: good/);
  assert.match(website, /Home page, .*: not good/);
  assert.doesNotMatch(game, /Home page/);
  assert.doesNotMatch(website, /Five trees/);
});

test('what needs work leaves until its new take, and the page says whether an agent heard it', async () => {
  await judge(INN, 'Needs work');
  assert.match(await section('Being made').textContent(), /Inn.*sent back, not heard yet/);
  await page.reload();
  await page.waitForSelector('article');
  assert.equal(await card(INN).count(), 0);
  saidIn('Sample game');
  await page.reload();
  await section('Being made').waitFor();
  assert.match(await section('Being made').textContent(), /Inn.*sent back$/);
});

test('the answer to one thing never covers the thumbs of the next, on a desktop and a phone', async () => {
  const isFree = () => page.evaluate(() => {
    const line = document.getElementById('line').getBoundingClientRect();
    return line.height > 0 && [...document.querySelectorAll('article .actions button')].every((button) => { const box = button.getBoundingClientRect(); return box.bottom <= line.top || box.top >= line.bottom || box.right <= line.left || box.left >= line.right; });
  });
  await judge(INN, 'Like');
  assert.equal(await isFree(), true);
  const url = page.url();
  await page.context().close();
  await open(url, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await card(BUTTON).getByRole('button', { name: 'This one' }).click();
  await page.locator('#line button').waitFor();
  assert.equal(await isFree(), true);
});

test('something new is asked for at the top, and stands beside the stream until it is heard', async () => {
  await page.locator('#wish-for').selectOption({ label: 'Sample website' });
  await page.fill('#wish', 'A page with the opening hours');
  const saved = page.waitForResponse('**/comments');
  await page.keyboard.press('Enter');
  await saved;
  assert.match(await section('Comes next').textContent(), /A page with the opening hours.*not heard yet/);
  assert.match(saidIn('Sample website'), /a new ask, .*A page with the opening hours/);
  assert.match(saidIn('Sample game'), /no new comments/);
});

test('an order names a project, all projects, or a thing of another project', async () => {
  await say('show me the website');
  assert.equal(await control('Sample website').getAttribute('aria-pressed'), 'true');
  await say('show me the inn');
  assert.equal(await control('Sample game').getAttribute('aria-pressed'), 'true');
  assert.equal(await here(), INN);
  await say('show me all projects');
  assert.equal(await control('All').getAttribute('aria-pressed'), 'true');
});

test('on a phone the stream fills the screen, and both sides are a tap away', async () => {
  const url = page.url();
  await page.context().close();
  await open(url, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  assert.equal(await section('Being made').isVisible(), false);
  await page.locator('#menu-state').click();
  assert.equal(await section('Being made').isVisible(), true);
  await page.keyboard.press('Escape');
  await page.locator('#menu').click();
  await control('Sample website').click();
  assert.equal(await page.locator('#links').isVisible(), false);
  assert.deepEqual(await titles(), [BUTTON, MENU, HOME]);
});

test('a word the server will never take gives way to the next, and is named', async () => {
  await page.route('**/comments', (route) => route.fulfill({ status: 400, json: { error: 'no' } }), { times: 1 });
  await card('Five trees').getByLabel('Needs work', { exact: true }).click();
  await page.locator('#line', { hasText: 'was not kept' }).waitFor();
  const saved = page.waitForResponse((answer) => answer.url().endsWith('/comments') && answer.status() === 201);
  await card(HOME).getByLabel('Needs work', { exact: true }).click();
  await saved;
  assert.match(saidIn('Sample website'), /not good/);
  assert.equal(await page.locator('#send').textContent(), 'Send');
});
