// The posts, the feed and the comments of Studio, run against the script and a server of its own.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { clean } from '../src/desk.mjs';
import { keyOf, thingsOf } from '../src/format.mjs';
import { Project } from './project.mjs';

const SCRIPT = fileURLToPath(new URL('../src/studio.mjs', import.meta.url));
let project;
let server;

beforeEach(() => {
  project = new Project().write('tree.png', 'a picture').write('door.mp4', '0123456789');
});
afterEach(() => {
  server?.kill();
  server = undefined;
  project.remove();
});

const run = (...args) => project.run(...args);
const post = (title, rung, media, ...more) => run('post', '--title', title, '--rung', rung, '--media', media, ...more);

async function serve() {
  server = spawn(process.execPath, [SCRIPT, 'serve', '--port', '0'], { cwd: project.root, env: project.env() });
  const line = await new Promise((resolve) => server.stdout.once('data', resolve));
  return Number(String(line).match(/localhost:(\d+)/)[1]);
}

// By http.request, since fetch settles a path's dots and refuses a host of the caller's own.
function call(port, path, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const sent = request({ host: '127.0.0.1', port, path, method, headers: { host: `localhost:${port}`, ...headers } }, (response) => {
      let text = '';
      response.on('data', (chunk) => (text += chunk)).on('end', () => resolve({ status: response.statusCode, headers: response.headers, text }));
    });
    sent.on('error', reject).end(body);
  });
}
const comment = (port, value, headers = {}) =>
  call(port, '/comments', { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(value) });

test('a post that is not whole refuses, and adds nothing', () => {
  const refused = [
    [run('post', '--rung', 'still', '--media', 'tree.png'), /needs a title/],
    [post('Tree', 'poster', 'tree.png'), /is no rung/],
    [post('Tree', 'still', 'gone.png'), /does not exist/],
    [post('Door', 'interaction', 'tree.png'), /one of \.mp4, \.webm, \.glb/],
    [post('Tree', 'still', 'door.mp4'), /one of \.png/],
    [post('Add a user', 'walkthrough', 'door.mp4'), /told as well as shown/],
  ];
  for (const [result, reason] of refused) {
    assert.equal(result.status, 1, result.output);
    assert.match(result.output, reason);
  }
  assert.equal(existsSync(join(project.root, '.studio')), false);
});

test('the feed holds the posts, serves their media, and stays out of git', async () => {
  assert.equal(post('Six trees', 'still', 'tree.png', '--tag', 'tree').status, 0);
  assert.equal(post('The door opens', 'interaction', 'door.mp4', '--say', 'The door opens.', '--say', 'The lamp comes on.').status, 0);
  assert.doesNotMatch(project.git('status', '--porcelain', '-uall'), /studio/);
  const port = await serve();
  const { posts } = JSON.parse((await call(port, '/feed.json')).text);
  assert.deepEqual(posts.map(({ title }) => title), ['Six trees', 'The door opens']);
  assert.deepEqual(posts[1].say, ['The door opens.', 'The lamp comes on.']);
  assert.deepEqual(posts[0].tags, ['tree']);
  assert.match((await call(port, '/')).text, /<title>Studio/);
  assert.equal((await call(port, '/media/lamp-game/2-1.mp4')).text, '0123456789');
  const part = await call(port, '/media/lamp-game/2-1.mp4', { headers: { range: 'bytes=2-4' } });
  assert.deepEqual([part.status, part.text, part.headers['content-range']], [206, '234', 'bytes 2-4/10']);
  assert.equal((await call(port, '/media/lamp-game/2-1.mp4', { headers: { range: 'bytes=20-' } })).status, 416);
});

test('a name no post holds, a path out of the folder and another host name reach nothing', async () => {
  post('Six trees', 'still', 'tree.png');
  const port = await serve();
  for (const path of ['/media/lamp-game/9.png', '/media/lamp-game/../posts.jsonl', '/media/lamp-game/%2e%2e/posts.jsonl', '/media/lamp-game/..%2fposts.jsonl', '/media/other/1-1.png', '/media/constructor/1-1.png', '/media/lamp-game', '/posts.jsonl']) {
    assert.equal((await call(port, path)).status, 404, path);
  }
  assert.equal((await call(port, '/feed.json', { headers: { host: `elsewhere.example:${port}` } })).status, 403);
});

test('a comment is printed once, and again with --all', async () => {
  post('Six trees', 'still', 'tree.png');
  const port = await serve();
  assert.equal((await comment(port, { post: 'lamp-game/1', text: ' Too stiff\nlike icicles ' }, { origin: `http://localhost:${port}` })).status, 201);
  assert.match(run('comments').output, /post 1, Six trees, .* UTC: Too stiff like icicles/);
  assert.match(run('comments').output, /no new comments/);
  assert.match(run('comments', '--all').output, /Too stiff/);
});

test('a comment from another site, on no post or without words refuses, and is never kept', async () => {
  post('Six trees', 'still', 'tree.png');
  const port = await serve();
  assert.equal((await comment(port, { post: 'lamp-game/1', text: 'hi' }, { origin: 'http://elsewhere.example' })).status, 403);
  assert.equal((await comment(port, { post: 'lamp-game/1', text: 'hi' }, { 'content-type': 'text/plain' })).status, 403);
  assert.equal((await comment(port, { post: 'lamp-game/7', text: 'hi' })).status, 400);
  assert.equal((await comment(port, { post: 'lamp-game/1', text: '  ' })).status, 400);
  assert.equal(existsSync(join(project.root, '.studio/comments.jsonl')), false);
  assert.match(readFileSync(join(project.root, '.studio/.gitignore'), 'utf8'), /^\*$/m);
});

test('a new take stands in the place of the earlier one, with what was said about it', async () => {
  post('Willow', 'still', 'tree.png', '--thing', 'willow');
  post('Oak', 'still', 'tree.png', '--thing', 'oak');
  const port = await serve();
  await comment(port, { post: 'lamp-game/1', text: 'Looks bad' });
  await comment(port, { post: 'lamp-game/2', text: 'Fine' });
  post('Willow, softer', 'still', 'tree.png', '--thing', 'willow');
  const { posts } = JSON.parse((await call(port, '/feed.json')).text);
  assert.deepEqual(posts.map(({ title, said, before }) => [title, said, before]), [['Oak', [], []], ['Willow, softer', ['Looks bad'], [{ id: 'lamp-game/1', media: ['lamp-game/1-1.png'] }]]]);
});

test('a look is kept with its moment, and an export holds the page, the newest takes, the ones before and their media', async () => {
  post('Willow', 'still', 'tree.png', '--thing', 'willow');
  post('Willow, softer', 'still', 'tree.png', '--thing', 'willow');
  const port = await serve();
  const sent = await call(port, '/looks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ post: 'lamp-game/2' }) });
  assert.equal(sent.status, 201);
  assert.match(run('looks').output, /^- \d{4}-\d\d-\d\d \d\d:\d\d:\d\d UTC, post 2, Willow, softer$/m);
  assert.equal(run('export', 'out').status, 0);
  assert.equal(JSON.parse(readFileSync(join(project.root, 'out/feed.json'), 'utf8')).posts.length, 1);
  assert.deepEqual([existsSync(join(project.root, 'out/index.html')), existsSync(join(project.root, 'out/media/lamp-game/2-1.png')), existsSync(join(project.root, 'out/media/lamp-game/1-1.png'))], [true, true, true]);
  assert.equal(run('export', 'out').status, 1);
});

test('a verdict is kept on a thing or on one of its versions, and is told in the next take', async () => {
  assert.equal(post('Bell', 'sound', 'ring.mp3', '--media', 'tone.mp3', '--thing', 'bell').status, 1);
  project.write('ring.mp3', 'a').write('tone.mp3', 'b');
  assert.equal(post('Bell', 'sound', 'ring.mp3', '--media', 'tone.mp3', '--thing', 'bell').status, 0);
  const port = await serve();
  assert.equal((await call(port, '/media/lamp-game/1-2.mp3')).text, 'b');
  for (const wrong of [{ verdict: 'meh' }, { verdict: 'toString' }, { verdict: 'good', option: 3 }, { verdict: 'good', option: '1' }]) {
    assert.equal((await comment(port, { post: 'lamp-game/1', ...wrong })).status, 400, JSON.stringify(wrong));
  }
  await comment(port, { post: 'lamp-game/1', verdict: 'good', option: 2 });
  await comment(port, { post: 'lamp-game/1', verdict: 'new' });
  assert.match(run('comments').output, /Bell, .* UTC: version 2: good\n.*Bell, .* UTC: none of them, make new ones/);
  post('Bell, deeper', 'sound', 'ring.mp3', '--thing', 'bell');
  assert.deepEqual(JSON.parse((await call(port, '/feed.json')).text).posts[0].said, ['version 2: good', 'none of them, make new ones']);
});

test('a doubt of the maker is confirmed and taken back, and a doubt nobody posted refuses', async () => {
  post('Inn', 'still', 'tree.png', '--doubt', 'The chimney floats');
  const port = await serve();
  assert.equal((await comment(port, { post: 'lamp-game/1', verdict: 'off', text: 'The roof leaks' })).status, 400);
  assert.equal((await comment(port, { post: 'lamp-game/1', verdict: 'off', text: 'The chimney floats' })).status, 201);
  await comment(port, { post: 'lamp-game/1', verdict: 'fine', text: 'The chimney floats' });
  assert.match(run('comments').output, /wrong, The chimney floats\n.*fine after all, The chimney floats/);
});

test('a dropped thing leaves the page, and comes back with a new post', async () => {
  post('Willow', 'still', 'tree.png', '--thing', 'willow');
  post('Oak', 'still', 'tree.png', '--thing', 'oak');
  assert.equal(run('drop', '--thing', 'elm').status, 1);
  assert.equal(run('drop', '--thing', 'willow').status, 0);
  assert.equal(run('drop', '--thing', 'willow').status, 1);
  const port = await serve();
  const titles = async () => JSON.parse((await call(port, '/feed.json')).text).posts.map(({ title }) => title);
  assert.deepEqual(await titles(), ['Oak']);
  post('Willow again', 'still', 'tree.png', '--thing', 'willow');
  assert.deepEqual(await titles(), ['Oak', 'Willow again']);
});

test('a done thing is brought back, and the feed names its project', async () => {
  post('Oak', 'still', 'tree.png');
  const port = await serve();
  await comment(port, { post: 'lamp-game/1', verdict: 'good' });
  assert.equal((await comment(port, { post: 'lamp-game/1', verdict: 'open' })).status, 201);
  assert.match(run('comments').output, /good\n.*not done yet, brought back/);
  assert.deepEqual(JSON.parse((await call(port, '/feed.json')).text).projects, [{ key: 'lamp-game', name: 'Lamp game', read: 2, links: [] }]);
});

test('one page holds every project, and a verdict goes back to the project it is about', async () => {
  const website = new Project(project.home, 'Bakery website').write('home.png', 'a page');
  try {
    post('Oak', 'still', 'tree.png');
    assert.equal(website.run('post', '--title', 'Home', '--rung', 'still', '--media', 'home.png').status, 0);
    const port = await serve();
    const feed = JSON.parse((await call(port, '/feed.json')).text);
    assert.deepEqual(feed.projects.map(({ name }) => name), ['Lamp game', 'Bakery website']);
    assert.deepEqual(feed.posts.map(({ id }) => id), ['lamp-game/1', 'bakery-website/1']);
    assert.equal((await call(port, '/media/bakery-website/1-1.png')).text, 'a page');
    assert.equal((await comment(port, { post: 'bakery-website/1', text: 'Too much bread' })).status, 201);
    assert.equal((await comment(port, { post: 'gone/1', text: 'hi' })).status, 400);
    assert.match(run('comments', '--all').output, /no comments/);
    assert.match(website.run('comments').output, /post 1, Home, .*Too much bread/);
  } finally {
    website.remove();
  }
});

test('a project whose folder is gone is skipped, and two folders of one name stay apart', async () => {
  const twin = new Project(project.home).write('elm.png', 'an elm');
  try {
    post('Oak', 'still', 'tree.png');
    twin.run('post', '--title', 'Elm', '--rung', 'still', '--media', 'elm.png');
    const port = await serve();
    const keys = async () => JSON.parse((await call(port, '/feed.json')).text).projects.map(({ key }) => key);
    assert.deepEqual(await keys(), ['lamp-game', 'lamp-game-2']);
    renameSync(twin.root, `${twin.root} away`);
    assert.deepEqual(await keys(), ['lamp-game']);
    renameSync(`${twin.root} away`, twin.root);
    assert.deepEqual(await keys(), ['lamp-game', 'lamp-game-2']);
  } finally {
    twin.remove();
  }
});

test('an unchanged feed is not sent again, and a new comment sends it', async () => {
  post('Oak', 'still', 'tree.png');
  const port = await serve();
  const { headers } = await call(port, '/feed.json');
  assert.equal((await call(port, '/feed.json', { headers: { 'if-none-match': headers.etag } })).status, 304);
  await comment(port, { post: 'lamp-game/1', text: 'Too stiff' });
  const next = await call(port, '/feed.json', { headers: { 'if-none-match': headers.etag } });
  assert.equal(next.status, 200);
  assert.match(next.text, /Too stiff/);
});

test('a removed thing leaves the page with the media of every take, and its next post starts afresh', async () => {
  post('Willow', 'still', 'tree.png', '--thing', 'willow');
  post('Willow, softer', 'still', 'tree.png', '--thing', 'willow');
  post('Oak', 'still', 'tree.png');
  const media = (name) => existsSync(join(project.root, '.studio/media', name));
  assert.equal(run('remove').status, 1);
  assert.equal(run('remove', '--thing', 'elm').status, 1);
  assert.match(run('remove', '--thing', 'willow').output, /Willow, softer is removed, with 2 files/);
  assert.equal(run('remove', '--thing', 'willow').status, 1);
  assert.deepEqual([media('1-1.png'), media('2-1.png'), media('3-1.png')], [false, false, true]);
  assert.equal(run('remove', '--post', '3').status, 0);
  assert.equal(media('3-1.png'), false);
  post('Willow again', 'still', 'tree.png', '--thing', 'willow');
  const port = await serve();
  const { posts } = JSON.parse((await call(port, '/feed.json')).text);
  assert.deepEqual(posts.map(({ title, before }) => [title, before]), [['Willow again', []]]);
});

test('a clean removes what was judged done long enough ago, and nothing else', async () => {
  post('Oak', 'still', 'tree.png');
  post('Elm', 'still', 'tree.png');
  post('Ash', 'still', 'tree.png');
  const old = '2026-01-01T00:00:00.000Z';
  const said = [{ post: 1, at: old, verdict: 'good' }, { post: 2, at: old, verdict: 'good' }, { post: 2, at: old, verdict: 'open' }, { post: 3, at: new Date().toISOString(), verdict: 'good' }];
  writeFileSync(join(project.root, '.studio/comments.jsonl'), said.map((one) => `${JSON.stringify(one)}\n`).join(''));
  assert.equal(run('clean').status, 1);
  assert.match(run('clean', '--days', '30').output, /1 things judged done are removed\n- Oak/);
  assert.deepEqual([1, 2, 3].map((id) => existsSync(join(project.root, `.studio/media/${id}-1.png`))), [false, true, true]);
});

test('waiting for comments ends with the next one, or at its time', async () => {
  post('Oak', 'still', 'tree.png');
  const port = await serve();
  assert.match(run('comments', '--wait', '0').output, /no new comments/);
  assert.equal(run('comments', '--wait', 'long').status, 1);
  const waiting = spawn(process.execPath, [SCRIPT, 'comments', '--wait', '1'], { cwd: project.root, env: project.env() });
  const heard = new Promise((resolve) => { waiting.stdout.once('data', resolve); });
  await comment(port, { post: 'lamp-game/1', text: 'Too stiff' });
  assert.match(String(await heard), /Oak, .*Too stiff/);
});

test('a take of a thing keeps its place by its newest post', () => {
  const at = '2026-01-01T00:00:00.000Z';
  const records = [{ id: 1, thing: 'a', media: ['1-1.png'], at }, { id: 2, media: ['2-1.png'], at }, { id: 3, thing: 'a', media: ['3-1.png'], at }];
  assert.deepEqual(thingsOf(records, []).map(({ post: { id }, before }) => [id, before.map((take) => take.id)]), [[2, []], [3, [1]]]);
});

test('projects that post for the first time at once all join, and posts at once get a number each', async () => {
  const others = Array.from({ length: 6 }, (_, index) => new Project(project.home, `Game ${index}`).write('elm.png', 'an elm'));
  const start = (one) => new Promise((resolve) => { spawn(process.execPath, [SCRIPT, 'post', '--title', 'Elm', '--rung', 'still', '--media', 'elm.png'], { cwd: one.root, env: one.env() }).on('close', resolve); });
  try {
    assert.deepEqual(await Promise.all([...others, others[0], others[0]].map(start)), Array(8).fill(0));
    assert.equal(JSON.parse(readFileSync(join(project.home, 'projects.json'), 'utf8')).length, 6);
    assert.deepEqual(readFileSync(join(others[0].root, '.studio/posts.jsonl'), 'utf8').trim().split('\n').map((line) => JSON.parse(line).id), [1, 2, 3]);
  } finally {
    others.forEach((one) => one.remove());
  }
});

test('a key is plain where the name is, and marked where it cannot hold the name', () => {
  assert.deepEqual([keyOf('Lamp game'), keyOf('Café 2')], ['lamp-game', 'cafe-2']);
  assert.notEqual(keyOf('Пекарня'), keyOf('Музей'));
  assert.match(keyOf('Музей'), /^project-[a-z0-9]+$/);
});

test('a clean finishes what an earlier one left halfway, and leaves a newer take alone', async () => {
  const records = [{ id: 1, media: ['1-1.png'], doubts: [] }, { id: 2, thing: 'oak', media: ['2-1.png'], doubts: [] }, { id: 3, thing: 'elm', media: ['3-1.png'], doubts: [] }];
  const stored = new Set(['1-1.png', '2-1.png', '3-1.png']);
  let isBroken = true;
  const store = {
    records: async () => [...records],
    comments: async () => [1, 2].map((id) => ({ post: id, at: new Date(0).toISOString(), verdict: 'good' })),
    addRecords: async (_, added) => { added.forEach((one) => records.push({ id: records.length + 1, ...one })); },
    kept: async (_, names) => names.filter((name) => stored.has(name)),
    deleteMedia: async (_, names) => {
      if (isBroken) {
        throw new Error('the storage is away');
      }
      names.forEach((name) => stored.delete(name));
    },
  };
  await assert.rejects(clean(store, 'game', 30));
  assert.equal(stored.size, 3);
  records.push({ id: 6, thing: 'oak', media: ['6-1.png'], doubts: [] });
  stored.add('6-1.png');
  isBroken = false;
  assert.deepEqual(await clean(store, 'game', 30), []);
  assert.deepEqual([...stored], ['3-1.png', '6-1.png']);
});

test('an agent tells what it makes, what comes next and what is new, and a link goes to the web alone', async () => {
  assert.equal(run('making').status, 1);
  assert.equal(run('tell').status, 1);
  assert.equal(run('making', '--thing', 'wall', '--title', 'Harbor wall', '--say', 'The stones follow the inn.').status, 0);
  assert.equal(run('next', '--thing', 'Fox').status, 0);
  assert.equal(run('tell', '--title', 'May the inn have two floors?', '--waits').status, 0);
  assert.equal(run('link', '--title', 'Wiki', '--to', 'https://example.com/old').status, 0);
  assert.equal(run('link', '--title', 'Wiki', '--to', 'https://example.com/wiki').status, 0);
  assert.equal(run('link', '--title', 'Trap', '--to', 'javascript:alert(1)').status, 1);
  const port = await serve();
  const feed = async () => JSON.parse((await call(port, '/feed.json')).text);
  const { posts, projects: [{ links }] } = await feed();
  assert.deepEqual(posts.map(({ kind, title, waits }) => [kind, title, waits]), [['making', 'Harbor wall', undefined], ['next', 'Fox', undefined], ['news', 'May the inn have two floors?', true]]);
  assert.deepEqual(links, [{ title: 'Wiki', to: 'https://example.com/wiki' }]);
  assert.equal(run('link', '--title', 'Wiki').status, 0);
  assert.deepEqual((await feed()).projects[0].links, []);
  post('Harbor wall', 'still', 'tree.png', '--thing', 'wall');
  assert.deepEqual((await feed()).posts.find(({ thing }) => thing === 'wall').before, []);
});

test('something new is asked of a project, and a like or a look at news wakes no agent', async () => {
  run('tell', '--title', 'The pages load faster');
  const port = await serve();
  assert.equal((await comment(port, { post: 'lamp-game/1', verdict: 'like' })).status, 201);
  assert.equal((await comment(port, { post: 'lamp-game/0', verdict: 'good' })).status, 400);
  assert.match(run('comments').output, /no new comments/);
  assert.equal(JSON.parse((await call(port, '/feed.json')).text).projects[0].read, 1);
  assert.equal((await comment(port, { post: 'lamp-game/0', text: 'Make me a fox' })).status, 201);
  assert.match(run('comments').output, /^- a new ask, .* UTC: Make me a fox$/m);
});
