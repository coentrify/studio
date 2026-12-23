// Opens the page in a real browser, on the sample projects, for each case afresh. Three.js comes from node_modules, so
// no case needs the network.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, afterEach, before, beforeEach } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const START = fileURLToPath(new URL('../example/start.mjs', import.meta.url));
const STUDIO = fileURLToPath(new URL('../src/studio.mjs', import.meta.url));
const THREE = fileURLToPath(new URL('../node_modules/three', import.meta.url));
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0';
const NO_GPU = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
export const SETTLED = 500;
let browser;
let folder;
let server;
export let page;
let faults;

before(async () => {
  browser = await chromium.launch({ args: NO_GPU });
});
after(() => browser.close());

beforeEach(async () => {
  folder = mkdtempSync(join(tmpdir(), 'studio-page-'));
  server = spawn(process.execPath, [START, '--port', '0', '--in', folder], { stdio: ['ignore', 'pipe', 'inherit'] });
  const line = await new Promise((resolve) => server.stdout.once('data', resolve));
  await open(String(line).match(/http\S+/)[0], { viewport: { width: 1440, height: 800 } });
});
afterEach(async () => {
  await page.context().close();
  server.kill();
  rmSync(folder, { recursive: true, force: true });
  assert.deepEqual(faults, []);
});

export async function open(url, options) {
  const context = await browser.newContext(options);
  await context.route(`${CDN}/**`, (route) => route.fulfill({ path: THREE + route.request().url().slice(CDN.length), contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' } }));
  page = await context.newPage();
  faults = [];
  page.on('pageerror', (error) => faults.push(error.message));
  await page.goto(url);
  await page.waitForSelector('article');
  await page.waitForTimeout(SETTLED);
}

export const card = (title) => page.locator('article', { has: page.getByRole('heading', { name: title, exact: true }) });
export const section = (name) => page.locator('#state section', { has: page.locator('h2', { hasText: name }) });
export const scrolled = () => page.evaluate(() => Math.round(scrollY));
export const wheel = async (by, times) => {
  for (let turn = 0; turn < times; turn += 1) {
    await page.mouse.wheel(0, by);
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(SETTLED);
};
export const say = async (text) => {
  await page.fill('#text', text);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(SETTLED);
};
export const here = () => page.locator('article[aria-current=true] h2').textContent();

export const control = (name) => page.locator('#index button', { hasText: name });
export const titles = () => page.locator('article h2').allTextContents();
export const tellIn = (name, ...args) => spawnSync(process.execPath, [STUDIO, ...args], { cwd: join(folder, name), env: { ...process.env, STUDIO_HOME: join(folder, 'home'), STUDIO_MAILBOX: '' }, encoding: 'utf8' }).stdout;
export const toView = (node) => node.evaluate((one) => one.scrollIntoView({ block: 'center', behavior: 'instant' }));
export const saidIn = (name) => tellIn(name, 'comments');
