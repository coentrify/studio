// The page in a browser, with more than one project in it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { card, control, here, open, page, saidIn, say, titles, toView } from './browser.mjs';

test('all projects stand in one feed, each card with its own, and the control shows one alone', async () => {
  assert.equal(await control('All').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(await titles(), ['Inn', 'Which bell rings when the inn door opens?', 'Which maple color?', 'Five trees', 'Which order button?', 'Home page']);
  assert.equal(await card('Inn').locator('.tag').textContent(), 'Sample game');
  assert.equal(await card('Home page').locator('.tag').textContent(), 'Sample website');
  const color = (title) => card(title).locator('.tag').evaluate((node) => getComputedStyle(node).backgroundColor);
  assert.notEqual(await color('Inn'), await color('Home page'));
  await control('Sample website').click();
  assert.deepEqual(await titles(), ['Which order button?', 'Home page']);
  assert.equal(await page.locator('.tag').count(), 0);
  assert.deepEqual(await page.locator('#index summary').allTextContents(), ['Parts1', 'Pages1']);
  await page.reload();
  await page.waitForSelector('article');
  assert.deepEqual(await titles(), ['Which order button?', 'Home page']);
  await control('All').click();
  assert.equal((await titles()).length, 6);
});

test('a verdict in the shared feed reaches its own project alone, and nothing on the page jumps', async () => {
  const trees = card('Five trees');
  await toView(trees);
  const above = card('Which maple color?');
  const before = (await above.boundingBox()).y;
  const saved = page.waitForResponse('**/comments');
  await trees.getByLabel('Good', { exact: true }).click();
  await saved;
  assert.equal(await trees.count(), 0);
  assert.equal((await above.boundingBox()).y, before);
  const home = card('Home page');
  await toView(home);
  const savedToo = page.waitForResponse('**/comments');
  await home.getByLabel('Not good', { exact: true }).click();
  await savedToo;
  const [game, website] = [saidIn('Sample game'), saidIn('Sample website')];
  assert.match(game, /Five trees, .*: good/);
  assert.match(website, /Home page, .*: not good/);
  assert.doesNotMatch(game, /Home page/);
  assert.doesNotMatch(website, /Five trees/);
});

test('an order names a project, all projects, or a thing of another project', async () => {
  await say('show me the website');
  assert.equal(await control('Sample website').getAttribute('aria-pressed'), 'true');
  await say('show me the inn');
  assert.equal(await control('Sample game').getAttribute('aria-pressed'), 'true');
  assert.equal(await here(), 'Inn');
  await say('show me all projects');
  assert.equal(await control('All').getAttribute('aria-pressed'), 'true');
});

test('on a phone the control and the card stay within the screen', async () => {
  const url = page.url();
  await page.context().close();
  await open(url, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await control('Sample website').click();
  const box = await control('Sample website').boundingBox();
  assert.ok(box.x >= 0 && box.x + box.width <= 390, JSON.stringify(box));
});

test('a word the server will never take gives way to the next, and is named', async () => {
  await page.route('**/comments', (route) => route.fulfill({ status: 400, json: { error: 'no' } }), { times: 1 });
  await card('Five trees').getByLabel('Not good', { exact: true }).click();
  await page.locator('#line', { hasText: 'was not kept' }).waitFor();
  const saved = page.waitForResponse((answer) => answer.url().endsWith('/comments') && answer.status() === 201);
  await card('Home page').getByLabel('Not good', { exact: true }).click();
  await saved;
  assert.match(saidIn('Sample website'), /not good/);
  assert.equal(await page.locator('#send').textContent(), 'Send');
});
