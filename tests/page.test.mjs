// The page in a real browser, on the sample game. Three.js comes from node_modules, so no test needs the network.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const START = fileURLToPath(new URL('../example/start.mjs', import.meta.url));
const THREE = fileURLToPath(new URL('../node_modules/three', import.meta.url));
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0';
const NO_GPU = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const SETTLED = 500;
let browser;
let folder;
let server;
let page;
let faults;

before(async () => {
  browser = await chromium.launch({ args: NO_GPU });
});
after(() => browser.close());

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'studio-page-'));
  server = spawn(process.execPath, [START, '--port', '0', '--in', folder], { stdio: ['ignore', 'pipe', 'inherit'] });
  const line = await new Promise((resolve) => server.stdout.once('data', resolve));
  await open(String(line).match(/http\S+/)[0], { viewport: { width: 1280, height: 800 } });
});
afterEach(async () => {
  await page.context().close();
  server.kill();
  rmSync(folder, { recursive: true, force: true });
  assert.deepEqual(faults, []);
});

async function open(url, options) {
  const context = await browser.newContext(options);
  await context.route(`${CDN}/**`, (route) => route.fulfill({ path: THREE + route.request().url().slice(CDN.length), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  page = await context.newPage();
  faults = [];
  page.on('pageerror', (error) => faults.push(error.message));
  await page.goto(url);
  await page.waitForSelector('canvas.media');
  await page.waitForTimeout(SETTLED);
}

const card = (title) => page.locator('article', { has: page.getByRole('heading', { name: title, exact: true }) });
const folderOf = (name) => page.locator('#index details', { has: page.locator('summary', { hasText: name }) });
const scrolled = () => page.evaluate(() => Math.round(scrollY));
const wheel = async (by, times) => {
  for (let turn = 0; turn < times; turn += 1) {
    await page.mouse.wheel(0, by);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(SETTLED);
};
const say = async (text) => {
  await page.fill('#text', text);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(SETTLED);
};
const here = () => page.locator('#index [aria-current=true] .label').textContent();

test('the wheel scrolls the page freely, also over a model the pointer only rests on', async () => {
  await page.mouse.move(700, 350);
  await page.evaluate(() => scrollTo(0, 5));
  await page.waitForTimeout(SETTLED);
  await wheel(70, 5);
  assert.equal(await scrolled(), 355);
});

test('the wheel zooms a model the pointer was moved onto, and going away from it scrolls on', async () => {
  const box = await page.locator('canvas.media').boundingBox();
  await page.mouse.move(box.x + 200, box.y + 200);
  await page.mouse.move(box.x + 300, box.y + 220, { steps: 3 });
  const before = await page.locator('canvas.media').screenshot();
  await wheel(-120, 6);
  assert.equal(await scrolled(), 0);
  assert.equal(before.equals(await page.locator('canvas.media').screenshot()), false);
  await wheel(120, 16);
  assert.ok((await scrolled()) > 0);
});

test('a good thing leaves the page for the archive, without moving the page, and comes back', async () => {
  await say('show me five trees');
  await card('Five trees').getByLabel('Good', { exact: true }).click();
  assert.equal(await card('Five trees').count(), 0);
  assert.equal(await folderOf('Done').locator('button').count(), 1);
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
      return Math.max(Math.abs(mark.top + mark.bottom - button.top - button.bottom), Math.abs(mark.left + mark.right - button.left - button.right)) / 2;
    }),
  );
  assert.ok(off.length > 0 && Math.max(...off) < 0.5, String(off));
});
