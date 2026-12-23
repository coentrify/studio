// The page in a browser: scrolling, judging and orders.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { card, section, here, page, say, scrolled, SETTLED, toView, wheel } from './browser.mjs';

test('the wheel scrolls the page freely, also over a model the pointer only rests on', async () => {
  await page.mouse.move(700, 400);
  await toView(card('Inn'));
  await page.locator('canvas.media').waitFor();
  const before = await scrolled();
  await wheel(70, 5);
  assert.equal(await scrolled(), before + 350);
});

test('the wheel zooms a model the pointer was moved onto, and going away from it scrolls on', async () => {
  await toView(card('Inn'));
  await page.locator('canvas.media').waitFor();
  const start = await scrolled();
  const box = await page.locator('canvas.media').boundingBox();
  await page.mouse.move(box.x + 200, box.y + 200);
  await page.mouse.move(box.x + 300, box.y + 220, { steps: 3 });
  const before = await page.locator('canvas.media').screenshot();
  await wheel(-120, 6);
  assert.equal(await scrolled(), start);
  assert.equal(before.equals(await page.locator('canvas.media').screenshot()), false);
  await wheel(120, 16);
  assert.ok((await scrolled()) > start);
});

test('a good thing leaves the page for the archive, without moving the page, and comes back', async () => {
  await say('show me five trees');
  await card('Five trees').getByLabel('Like', { exact: true }).click();
  assert.equal(await card('Five trees').count(), 0);
  assert.equal(await section('Done').locator('.row').count(), 1);
  await page.locator('#line button').click();
  assert.equal(await card('Five trees').count(), 1);
});

test('a version is looked at in its card, and picked with one button', async () => {
  await say('show me the maple');
  const maple = card('Which maple color?');
  await maple.locator('.choosable').nth(2).click();
  await page.waitForTimeout(SETTLED);
  assert.equal(await maple.locator('.stage canvas').count(), 1);
  await maple.getByLabel('This one').click();
  assert.equal(await maple.count(), 0);
});

test('an order is done, and anything more than an order is kept as a remark', async () => {
  await say('okay, show me the bell');
  assert.match(await here(), /bell/);
  await say('the bells are too loud');
  assert.equal(await card('Which bell rings when the inn door opens?').locator('.comments p').textContent(), 'the bells are too loud');
  await say('show me the inn');
  assert.equal(await here(), 'Inn');
});

test('every icon stands in the middle of its button', async () => {
  const off = await page.evaluate(() =>
    [...document.querySelectorAll('button svg path')].filter((path) => path.checkVisibility()).map((path) => {
      const [mark, button] = [path.getBoundingClientRect(), path.closest('button').getBoundingClientRect()];
      // Beside a word the icon stands in the middle of the button's height alone.
      const aside = path.closest('button').textContent ? 0 : Math.abs(mark.left + mark.right - button.left - button.right);
      return Math.max(Math.abs(mark.top + mark.bottom - button.top - button.bottom), aside) / 2;
    }),
  );
  assert.ok(off.length > 0 && Math.max(...off) < 0.5, String(off));
});
