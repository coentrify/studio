// The online mailbox in Cloudflare's emulator on this machine: the command line posts, the director judges in a
// browser, and nobody gets in without a key.
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { getPlatformProxy } from 'wrangler';
import { clean, remove } from '../src/desk.mjs';
import { CloudflareStore } from '../src/stores/cloudflare.mjs';
import { Project } from './project.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SCRIPT = fileURLToPath(new URL('../scripts/mailbox.mjs', import.meta.url));
const WRANGLER = fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const PICTURE = readFileSync(new URL('../example/media/trees.jpg', import.meta.url));
const COOKIE = '__Host-studio';
const START_MS = 60_000;
const state = mkdtempSync(join(tmpdir(), 'studio-mailbox-'));
const projects = [];
let emulator;
let address;
let director;
let agent;

const freePort = () => new Promise((resolve) => { const server = createServer().listen(0, '127.0.0.1', () => { const { port } = server.address(); server.close(() => resolve(port)); }); });
function key(...args) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [SCRIPT, 'key', ...args, '--local', '--state', state], { encoding: 'utf8' });
  assert.equal(status, 0, stderr);
  return stdout.trim().split('\n').at(-1);
}

before(async () => {
  const port = await freePort();
  address = `http://localhost:${port}`;
  // In a process group of its own, so the emulator's own children end with it.
  emulator = spawn(process.execPath, [SCRIPT, 'start', '--port', String(port), '--state', state], { detached: true });
  await new Promise((resolve, reject) => {
    let said = '';
    const late = setTimeout(() => reject(new Error(`the emulator did not start\n${said}`)), START_MS);
    const hear = (chunk) => { said += chunk; if (said.includes('Ready on')) { clearTimeout(late); resolve(); } };
    emulator.stdout.on('data', hear);
    emulator.stderr.on('data', hear);
  });
  director = key('add', 'director', '--role', 'director');
  agent = key('add', 'agent-1', '--role', 'agent');
});
after(async () => {
  const ended = new Promise((resolve) => { emulator.once('close', resolve); });
  process.kill(-emulator.pid, 'SIGTERM');
  await ended;
  // A child that outlives its parent is still of the group, and the group is gone where none did.
  try {
    process.kill(-emulator.pid, 'SIGKILL');
  } catch (error) {
    assert.equal(error.code, 'ESRCH');
  }
  projects.forEach((project) => project.remove());
  rmSync(state, { recursive: true, force: true });
});

function projectOf(name) {
  const project = new Project(undefined, name).write('tree.jpg', PICTURE).write('oak.jpg', PICTURE);
  projects.push(project);
  return { project, run: (...args) => project.runWith({ STUDIO_MAILBOX: address, STUDIO_KEY: agent }, ...args) };
}
const get = (path, headers = {}) => fetch(`${address}${path}`, { headers, redirect: 'manual' });
const signedIn = (path, headers = {}) => get(path, { cookie: `${COOKIE}=${director}`, ...headers });
const write = (path, value, headers = {}) => fetch(`${address}${path}`, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(value) });

const agentOf = (name) => ({ authorization: `Bearer ${agent}`, 'x-studio-project': encodeURIComponent(name) });

test('an agent posts, the director judges in a browser, the agent hears it, and a removed thing is gone from storage', async () => {
  const [game, website] = [projectOf('Lamp game'), projectOf('Bakery website')];
  assert.match(game.run('post', '--title', 'Oak', '--rung', 'still', '--media', 'tree.jpg', '--thing', 'oak', '--doubt', 'The trunk is thin').output, /post 1, Oak/);
  assert.match(game.run('post', '--title', 'Which elm?', '--rung', 'still', '--media', 'tree.jpg', '--media', 'oak.jpg', '--thing', 'elm').output, /post 2, Which elm/);
  assert.match(website.run('post', '--title', 'Home', '--rung', 'still', '--media', 'tree.jpg').output, /post 1, Home/);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const faults = [];
    page.on('pageerror', ({ message }) => faults.push(message));
    await page.goto(address);
    await page.getByLabel('Your key').fill('not-the-key-of-the-director');
    await page.getByRole('button', { name: 'Open' }).click();
    await page.getByText('This key does not open Studio.').waitFor();
    await page.getByLabel('Your key').fill(agent);
    await page.getByRole('button', { name: 'Open' }).click();
    await page.getByText('This key does not open Studio.').waitFor();
    await page.getByLabel('Your key').fill(key('add', 'phone', '--role', 'director'));
    await page.getByRole('button', { name: 'Open' }).click();
    const oak = page.locator('article', { has: page.getByRole('heading', { name: 'Oak', exact: true }) });
    await oak.waitFor();
    assert.equal(await page.locator('article').count(), 3);
    await page.waitForFunction(() => { const picture = document.querySelector('article img'); return picture.complete && picture.naturalWidth > 0; });
    const saved = page.waitForResponse('**/comments');
    await oak.getByLabel('Needs work', { exact: true }).click();
    assert.equal((await saved).status(), 201);
    key('remove', 'phone');
    await page.getByLabel('Your key').waitFor();
    assert.equal(await page.locator('article').count(), 0);
    assert.deepEqual(faults, []);
  } finally {
    await browser.close();
  }
  assert.match(game.run('comments').output, /post 1, Oak, .*: not good/);
  assert.match(game.run('comments').output, /no new comments/);
  assert.match(website.run('comments', '--all').output, /no comments/);
  assert.match(game.run('looks').output, /post \d, /);
  const [stored, name] = ['lamp-game/1-1.jpg', join(state, 'fetched.jpg')];
  const inBucket = () => spawnSync(process.execPath, [WRANGLER, 'r2', 'object', 'get', `coentrify-studio/${stored}`, '--local', '--persist-to', state, '--file', name], { cwd: ROOT, encoding: 'utf8' }).status === 0;
  assert.equal(inBucket(), true);
  assert.equal((await signedIn(`/media/${stored}`)).status, 200);
  assert.match(game.run('remove', '--thing', 'oak').output, /Oak is removed, with 1 files/);
  assert.equal(inBucket(), false);
  assert.equal((await signedIn(`/media/${stored}`)).status, 404);
  assert.equal(game.run('remove', '--thing', 'oak').status, 1);
});

test('media comes whole and by the range a player asks for, and an unchanged feed is not sent again', async () => {
  const { run } = projectOf('Range game');
  run('post', '--title', 'Oak', '--rung', 'still', '--media', 'tree.jpg');
  const whole = await signedIn('/media/range-game/1-1.jpg');
  assert.deepEqual([whole.headers.get('content-type'), Buffer.from(await whole.arrayBuffer()).equals(PICTURE)], ['image/jpeg', true]);
  const part = await signedIn('/media/range-game/1-1.jpg', { range: 'bytes=2-4' });
  assert.deepEqual([part.status, part.headers.get('content-range'), Buffer.from(await part.arrayBuffer())], [206, `bytes 2-4/${PICTURE.length}`, PICTURE.subarray(2, 5)]);
  const etag = (await signedIn('/feed.json')).headers.get('etag');
  assert.equal((await signedIn('/feed.json', { 'if-none-match': etag })).status, 304);
  run('post', '--title', 'Elm', '--rung', 'still', '--media', 'tree.jpg');
  assert.equal((await signedIn('/feed.json', { 'if-none-match': etag })).status, 200);
});

test('without a key, with a wrong one and with one taken back, nothing answers', async () => {
  const { run } = projectOf('Secret game');
  assert.equal(run('post', '--title', 'Secret oak', '--rung', 'still', '--media', 'tree.jpg').status, 0);
  const lost = key('add', 'lost-phone', '--role', 'director');
  assert.equal((await get('/feed.json', { cookie: `${COOKIE}=${lost}` })).status, 200);
  key('remove', 'lost-phone');
  const gone = key('add', 'gone-agent', '--role', 'agent');
  key('remove', 'gone-agent');
  const strangers = [{}, { cookie: `${COOKIE}=${'x'.repeat(43)}` }, { cookie: `${COOKIE}=${lost}` }, { cookie: `${COOKIE}=${agent}` }, { cookie: `${COOKIE}=${gone}` }, { authorization: `Bearer ${director}` }, { authorization: `Bearer ${agent}` }, { authorization: `Bearer ${gone}` }];
  for (const headers of strangers) {
    for (const path of ['/', '/feed.json', '/media/secret-game/1-1.jpg', '/media/none/1-1.jpg', '/anything']) {
      const answer = await get(path, headers);
      assert.equal(answer.status, 401, `${path} ${JSON.stringify(Object.keys(headers))}`);
      assert.doesNotMatch(await answer.text(), /Secret oak|secret-game/);
    }
    for (const path of ['/comments', '/looks']) {
      assert.equal((await write(path, { post: 'secret-game/1', verdict: 'good' }, headers)).status, 401, path);
    }
  }
  for (const headers of strangers.filter(({ authorization }) => authorization !== `Bearer ${agent}`).concat({ cookie: `${COOKIE}=${director}` })) {
    for (const call of ['posts', 'comments', 'drop', 'remove', 'clean', 'posts/1/show']) {
      assert.equal((await write(`/api/secret-game/${call}`, { thing: 'oak', days: 0 }, headers)).status, 401, call);
    }
    assert.equal((await get('/api/secret-game/looks', headers)).status, 401);
    assert.equal((await fetch(`${address}/api/secret-game/media/1-1.jpg`, { method: 'PUT', headers, body: 'x' })).status, 401);
  }
  assert.match(run('comments', '--all').output, /no comments/);
});

test('another site writes nothing and signs nobody in, though the browser is signed in', async () => {
  const { run } = projectOf('Other game');
  run('post', '--title', 'Oak', '--rung', 'still', '--media', 'tree.jpg');
  const cookie = `${COOKIE}=${director}`;
  const comment = { post: 'other-game/1', text: 'hi' };
  assert.equal((await write('/comments', comment, { cookie, origin: 'https://elsewhere.example' })).status, 403);
  assert.equal((await write('/comments', comment, { cookie, 'content-type': 'text/plain' })).status, 403);
  const form = (origin) => fetch(`${address}/sign-in`, { method: 'POST', redirect: 'manual', headers: { origin }, body: new URLSearchParams({ key: director }) });
  assert.equal((await form('https://elsewhere.example')).status, 403);
  const signed = await form(address);
  assert.equal(signed.status, 303);
  assert.match(signed.headers.get('set-cookie'), /^__Host-studio=[^;]+; Path=\/; Max-Age=\d+; Secure; HttpOnly; SameSite=Lax$/);
});

test('a post shows once its media arrived, and a file no post waits for is refused', async () => {
  const headers = agentOf('Slow game');
  const begun = await (await write('/api/slow-game/posts', { title: 'Oak', rung: 'still', media: ['tree.jpg'] }, headers)).json();
  assert.deepEqual(begun, { id: 1, media: ['1-1.jpg'] });
  const isListed = async () => (await (await signedIn('/feed.json')).json()).projects.some(({ key: one }) => one === 'slow-game');
  const put = (name) => fetch(`${address}/api/slow-game/media/${name}`, { method: 'PUT', headers, body: PICTURE });
  assert.equal(await isListed(), false);
  assert.equal((await write('/api/slow-game/posts/1/show', {}, headers)).status, 400);
  assert.equal((await put('1-2.jpg')).status, 400);
  assert.equal((await put('1-1.jpg')).status, 200);
  assert.equal((await signedIn('/media/slow-game/1-1.jpg')).status, 404);
  assert.equal((await write('/api/slow-game/posts/1/show', {}, headers)).status, 200);
  assert.equal(await isListed(), true);
  assert.equal((await put('1-1.jpg')).status, 400);
  for (const wrong of [{ title: '' }, { rung: 'poster' }, { media: ['a.html'] }, { media: [] }, { doubts: [1] }]) {
    assert.equal((await write('/api/slow-game/posts', { title: 'Oak', rung: 'still', media: ['tree.jpg'], ...wrong }, headers)).status, 400, JSON.stringify(wrong));
  }
});

test('two agents posting at once get a number each', async () => {
  const headers = agentOf('Busy game');
  const begun = await Promise.all(Array.from({ length: 8 }, () => write('/api/busy-game/posts', { title: 'Oak', rung: 'still', media: ['tree.jpg'] }, headers).then((answer) => answer.json())));
  assert.deepEqual(begun.map(({ id }) => id).toSorted((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('the command line names what is wrong with its key or its address, and never the key', () => {
  const { project } = projectOf('Wrong game');
  const wrong = project.runWith({ STUDIO_MAILBOX: address, STUDIO_KEY: 'a-key-that-opens-nothing' }, 'comments');
  assert.deepEqual([wrong.status, /does not know this key/.test(wrong.output), wrong.output.includes('a-key-that')], [1, true, false]);
  assert.match(project.runWith({ STUDIO_MAILBOX: 'http://studio.example', STUDIO_KEY: agent }, 'comments').output, /https address/);
  assert.match(project.runWith({ STUDIO_MAILBOX: 'http://localhost:9', STUDIO_KEY: agent }, 'comments').output, /does not answer/);
});

test('a comment is new until an agent said that it heard it', async () => {
  const { run } = projectOf('Lossy game');
  run('post', '--title', 'Oak', '--rung', 'still', '--media', 'tree.jpg');
  assert.equal((await write('/comments', { post: 'lossy-game/1', verdict: 'good' }, { cookie: `${COOKIE}=${director}` })).status, 201);
  const ask = async () => (await write('/api/lossy-game/comments', {}, agentOf('Lossy game'))).json();
  assert.equal((await ask()).comments.length, 1);
  assert.equal((await ask()).comments.length, 1);
  assert.match(run('comments').output, /Oak, .*: good/);
  assert.equal((await ask()).comments.length, 0);
});

test('two projects whose names give one key never touch each other', async () => {
  const [bakery, museum, twin, dotted] = ['Пекарня', 'Музей', 'Twin game', 'twin.game'].map(projectOf);
  for (const { run } of [bakery, museum, twin]) {
    assert.equal(run('post', '--title', 'Logo', '--rung', 'still', '--media', 'tree.jpg', '--thing', 'logo').status, 0);
  }
  for (const args of [['post', '--title', 'Logo', '--rung', 'still', '--media', 'tree.jpg'], ['remove', '--thing', 'logo'], ['comments']]) {
    const result = dotted.run(...args);
    assert.equal(result.status, 1);
    assert.match(result.output, /holds another project, "Twin game"/);
  }
  const { projects: listed, posts } = await (await signedIn('/feed.json')).json();
  assert.equal(new Set(listed.map(({ key: one }) => one)).size, listed.length);
  const spelled = (name) => write('/api/cafe/comments', {}, agentOf(name));
  projectOf('Café'.normalize('NFC')).run('post', '--title', 'Cup', '--rung', 'still', '--media', 'tree.jpg');
  assert.equal((await spelled('Café'.normalize('NFD'))).status, 200);
  assert.equal(posts.filter(({ title, before }) => title === 'Logo' && before.length === 0).length, 3);
});

test('a take whose thing was removed on its way is refused, and says so', async () => {
  const headers = agentOf('Race game');
  projectOf('Race game').run('post', '--title', 'Oak', '--rung', 'still', '--media', 'tree.jpg', '--thing', 'oak');
  await write('/api/race-game/posts', { title: 'Oak, softer', rung: 'still', media: ['tree.jpg'], thing: 'oak' }, headers);
  assert.equal((await write('/api/race-game/remove', { thing: 'oak' }, headers)).status, 200);
  await fetch(`${address}/api/race-game/media/2-1.jpg`, { method: 'PUT', headers, body: PICTURE });
  const shown = await write('/api/race-game/posts/2/show', {}, headers);
  assert.deepEqual([shown.status, /Post it again/.test((await shown.json()).error)], [400, true]);
  assert.equal((await signedIn('/media/race-game/2-1.jpg')).status, 404);
});

test('a hundred projects, a large removal and a large clean stay far under the queries the free plan allows', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'studio-queries-'));
  const { env, dispose } = await getPlatformProxy({ configPath: join(ROOT, 'wrangler.jsonc'), persist: { path: folder } });
  try {
    for (const file of readdirSync(join(ROOT, 'migrations'))) {
      await env.DB.batch(readFileSync(join(ROOT, 'migrations', file), 'utf8').split(';\n').filter((sql) => sql.trim()).map((sql) => env.DB.prepare(sql)));
    }
    let queries = 0;
    const counting = { prepare: (sql) => { queries += 1; return env.DB.prepare(sql); }, batch: (all) => env.DB.batch(all) };
    const store = new CloudflareStore(counting, env.MEDIA);
    const post = { title: 'Oak', rung: 'still', say: [], tags: [], doubts: [] };
    for (let number = 0; number < 100; number += 1) {
      const { id } = await store.begin(`game-${number}`, `Game ${number}`, post, ['a.jpg']);
      await store.show(`game-${number}`, id);
    }
    const old = new Date(0).toISOString();
    const records = (thing) => Array.from({ length: 30 }, (_, index) => ({ ...post, at: old, thing: thing ?? `thing ${index}`, media: [] }));
    await store.addRecords('game-0', records('oak'));
    await store.addRecords('game-1', records());
    for (let id = 2; id <= 31; id += 1) {
      await store.addComment('game-1', { post: id, at: old, verdict: 'good' });
      await store.storeMedia('game-0', `${id}-1.jpg`, 'x', 'image/jpeg');
    }
    const cost = async (work) => { queries = 0; const result = await work(); return { result, queries }; };
    const feed = await cost(() => store.all());
    assert.deepEqual([feed.result.length, feed.queries <= 5], [100, true], `${feed.queries} queries`);
    const cleaned = await cost(() => clean(store, 'game-1', 30));
    assert.deepEqual([cleaned.result.length, cleaned.queries <= 10], [30, true], `${cleaned.queries} queries`);
    const removed = await cost(() => remove(store, 'game-0', { thing: 'oak' }));
    assert.deepEqual([removed.result.title, removed.queries <= 10], ['Oak', true], `${removed.queries} queries`);
  } finally {
    await dispose();
    rmSync(folder, { recursive: true, force: true });
  }
});
