// Fills Studio with the posts of two sample projects, a game and a website, and serves them, so the page can be tried
// without a project.
//
// usage: node example/start.mjs [--port <port>] [--in <folder>]
//
// The posts stand in example/projects/, or in the folder given, and are made again at every start.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { port: { type: 'string', default: '4747' }, in: { type: 'string' } } });
const STUDIO = fileURLToPath(new URL('../src/studio.mjs', import.meta.url));
const MEDIA = fileURLToPath(new URL('./media/', import.meta.url));
const folder = values.in ?? fileURLToPath(new URL('./projects/', import.meta.url));
const GAME = join(folder, 'Sample game');
const WEBSITE = join(folder, 'Sample website');
const HOME = join(folder, 'home');
// The samples keep a list of their own, so they never join the projects of this machine, and never go online.
const env = { ...process.env, STUDIO_HOME: HOME, STUDIO_MAILBOX: '' };

const all = (name, list) => list.flatMap((value) => [`--${name}`, value]);
function run(project, ...args) {
  const { status, stderr } = spawnSync(process.execPath, [STUDIO, ...args], { cwd: project, env, encoding: 'utf8' });
  if (status !== 0) {
    throw new Error(stderr);
  }
}
const link = (project, title, to) => run(project, 'link', '--title', title, '--to', to);
function post(project, title, rung, media, { thing, tag, say = [], doubts = [] }, ...more) {
  run(project, 'post', '--title', title, '--rung', rung, ...all('media', media.map((file) => join(MEDIA, file))), '--thing', thing, '--tag', tag, ...all('say', say), ...all('doubt', doubts), ...more);
}

rmSync(HOME, { recursive: true, force: true });
for (const project of [GAME, WEBSITE]) {
  rmSync(join(project, '.studio'), { recursive: true, force: true });
  mkdirSync(project, { recursive: true });
}
link(GAME, 'Wiki', 'https://example.com/game/wiki');
link(GAME, 'Play the latest build', 'https://example.com/game/play');
link(WEBSITE, 'Wiki', 'https://example.com/bakery/wiki');
link(WEBSITE, 'Live site', 'https://example.com/bakery');
post(GAME, 'Inn', 'interaction', ['inn-before.mp4'], { thing: 'inn', tag: 'Buildings' });
post(WEBSITE, 'Which order button?', 'still', ['button-1.jpg', 'button-2.jpg', 'button-3.jpg'], { thing: 'button', tag: 'Parts' }, '--waits');
run(WEBSITE, 'next', '--thing', 'Checkout', '--say', 'waits for the button');
post(WEBSITE, 'Home page', 'still', ['home-page.jpg'], { thing: 'home', tag: 'Pages', doubts: ['The heading is too large', 'The picture says too little'] });
post(GAME, 'Five trees', 'still', ['trees.jpg'], { thing: 'trees', tag: 'Trees', doubts: ['The two pines look the same', 'The trunks are too straight'] });
run(WEBSITE, 'tell', '--title', 'The menu page loads twice as fast', '--say', 'The pictures were too large for a phone.');
post(GAME, 'Which maple color?', 'look-around', ['maple-1.glb', 'maple-2.glb', 'maple-3.glb'], { thing: 'maple', tag: 'Trees' });
post(GAME, 'Which bell rings when the inn door opens?', 'sound', ['bell-1.mp3', 'bell-2.mp3', 'bell-3.mp3'], { thing: 'bell', tag: 'Sounds' });
run(GAME, 'next', '--thing', 'Fox', '--say', 'after the trees');
run(GAME, 'making', '--thing', 'Harbor wall', '--say', 'The stones follow the inn.');
post(GAME, 'Inn', 'interaction', ['inn.glb'], { thing: 'inn', tag: 'Buildings', say: ['The chimney stands in the roof, and the door opens.'], doubts: ['The roof looks too thin', 'The walls are too plain', 'The inside is empty'] });
const server = spawn(process.execPath, [STUDIO, 'serve', '--port', values.port], { cwd: GAME, env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill());
}
