// The posts, the feed and the comments of Studio, run against the script and a server of its own.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { request } from 'node:http';
import { basename, join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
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
  server = spawn(process.execPath, [SCRIPT, 'serve', '--port', '0'], { cwd: project.root });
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
  assert.equal((await call(port, '/media/2-1.mp4')).text, '0123456789');
  const part = await call(port, '/media/2-1.mp4', { headers: { range: 'bytes=2-4' } });
  assert.deepEqual([part.status, part.text, part.headers['content-range']], [206, '234', 'bytes 2-4/10']);
  assert.equal((await call(port, '/media/2-1.mp4', { headers: { range: 'bytes=20-' } })).status, 416);
});

test('a name no post holds, a path out of the folder and another host name reach nothing', async () => {
  post('Six trees', 'still', 'tree.png');
  const port = await serve();
  for (const path of ['/media/9.png', '/media/../posts.jsonl', '/media/%2e%2e/posts.jsonl', '/posts.jsonl']) {
    assert.equal((await call(port, path)).status, 404, path);
  }
  assert.equal((await call(port, '/feed.json', { headers: { host: `elsewhere.example:${port}` } })).status, 403);
});

test('a comment is printed once, and again with --all', async () => {
  post('Six trees', 'still', 'tree.png');
  const port = await serve();
  assert.equal((await comment(port, { post: 1, text: ' Too stiff\nlike icicles ' }, { origin: `http://localhost:${port}` })).status, 201);
  assert.match(run('comments').output, /post 1, Six trees, .* UTC: Too stiff like icicles/);
  assert.match(run('comments').output, /no new comments/);
  assert.match(run('comments', '--all').output, /Too stiff/);
});

test('a comment from another site, on no post or without words refuses, and is never kept', async () => {
  post('Six trees', 'still', 'tree.png');
  const port = await serve();
  assert.equal((await comment(port, { post: 1, text: 'hi' }, { origin: 'http://elsewhere.example' })).status, 403);
  assert.equal((await comment(port, { post: 1, text: 'hi' }, { 'content-type': 'text/plain' })).status, 403);
  assert.equal((await comment(port, { post: 7, text: 'hi' })).status, 400);
  assert.equal((await comment(port, { post: 1, text: '  ' })).status, 400);
  assert.equal(existsSync(join(project.root, '.studio/comments.jsonl')), false);
  assert.match(readFileSync(join(project.root, '.studio/.gitignore'), 'utf8'), /^\*$/m);
});

test('a new take stands in the place of the earlier one, with what was said about it', async () => {
  post('Willow', 'still', 'tree.png', '--thing', 'willow');
  post('Oak', 'still', 'tree.png', '--thing', 'oak');
  const port = await serve();
  await comment(port, { post: 1, text: 'Looks bad' });
  await comment(port, { post: 2, text: 'Fine' });
  post('Willow, softer', 'still', 'tree.png', '--thing', 'willow');
  const { posts } = JSON.parse((await call(port, '/feed.json')).text);
  assert.deepEqual(posts.map(({ title, said, before }) => [title, said, before]), [['Oak', [], []], ['Willow, softer', ['Looks bad'], [{ id: 1, media: ['1-1.png'] }]]]);
});

test('a look is kept with its moment, and an export holds the page, the newest takes, the ones before and their media', async () => {
  post('Willow', 'still', 'tree.png', '--thing', 'willow');
  post('Willow, softer', 'still', 'tree.png', '--thing', 'willow');
  const port = await serve();
  const sent = await call(port, '/looks', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ post: 2 }) });
  assert.equal(sent.status, 201);
  assert.match(run('looks').output, /^- \d{4}-\d\d-\d\d \d\d:\d\d:\d\d UTC, post 2, Willow, softer$/m);
  assert.equal(run('export', 'out').status, 0);
  assert.equal(JSON.parse(readFileSync(join(project.root, 'out/feed.json'), 'utf8')).posts.length, 1);
  assert.deepEqual([existsSync(join(project.root, 'out/index.html')), existsSync(join(project.root, 'out/media/2-1.png')), existsSync(join(project.root, 'out/media/1-1.png'))], [true, true, true]);
  assert.equal(run('export', 'out').status, 1);
});

test('a verdict is kept on a thing or on one of its versions, and is told in the next take', async () => {
  assert.equal(post('Bell', 'sound', 'ring.mp3', '--media', 'tone.mp3', '--thing', 'bell').status, 1);
  project.write('ring.mp3', 'a').write('tone.mp3', 'b');
  assert.equal(post('Bell', 'sound', 'ring.mp3', '--media', 'tone.mp3', '--thing', 'bell').status, 0);
  const port = await serve();
  assert.equal((await call(port, '/media/1-2.mp3')).text, 'b');
  for (const wrong of [{ verdict: 'meh' }, { verdict: 'toString' }, { verdict: 'good', option: 3 }, { verdict: 'good', option: '1' }]) {
    assert.equal((await comment(port, { post: 1, ...wrong })).status, 400, JSON.stringify(wrong));
  }
  await comment(port, { post: 1, verdict: 'good', option: 2 });
  await comment(port, { post: 1, verdict: 'new' });
  assert.match(run('comments').output, /Bell, .* UTC: version 2: good\n.*Bell, .* UTC: none of them, make new ones/);
  post('Bell, deeper', 'sound', 'ring.mp3', '--thing', 'bell');
  assert.deepEqual(JSON.parse((await call(port, '/feed.json')).text).posts[0].said, ['version 2: good', 'none of them, make new ones']);
});

test('a doubt of the maker is confirmed and taken back, and a doubt nobody posted refuses', async () => {
  post('Inn', 'still', 'tree.png', '--doubt', 'The chimney floats');
  const port = await serve();
  assert.equal((await comment(port, { post: 1, verdict: 'off', text: 'The roof leaks' })).status, 400);
  assert.equal((await comment(port, { post: 1, verdict: 'off', text: 'The chimney floats' })).status, 201);
  await comment(port, { post: 1, verdict: 'fine', text: 'The chimney floats' });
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
  await comment(port, { post: 1, verdict: 'good' });
  assert.equal((await comment(port, { post: 1, verdict: 'open' })).status, 201);
  assert.match(run('comments').output, /good\n.*not done yet, brought back/);
  assert.equal(JSON.parse((await call(port, '/feed.json')).text).project, basename(project.root));
});
