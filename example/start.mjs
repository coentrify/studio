// Fills Studio with the sample game's posts and serves them, so the page can be tried without a project.
//
// usage: node example/start.mjs [--port <port>] [--in <folder>]
//
// The posts stand in example/Sample game/, or in the folder given, and are made again at every start.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({ options: { port: { type: 'string', default: '4747' }, in: { type: 'string' } } });
const STUDIO = fileURLToPath(new URL('../src/studio.mjs', import.meta.url));
const MEDIA = fileURLToPath(new URL('./media/', import.meta.url));
const folder = values.in ?? fileURLToPath(new URL('./Sample game/', import.meta.url));

const all = (name, list) => list.flatMap((value) => [`--${name}`, value]);
function post(title, rung, media, { thing, tag, say = [], doubts = [] }) {
  const args = ['post', '--title', title, '--rung', rung, ...all('media', media.map((file) => join(MEDIA, file))), '--thing', thing, '--tag', tag, ...all('say', say), ...all('doubt', doubts)];
  const { status, stderr } = spawnSync(process.execPath, [STUDIO, ...args], { cwd: folder, encoding: 'utf8' });
  if (status !== 0) {
    throw new Error(stderr);
  }
}

rmSync(join(folder, '.studio'), { recursive: true, force: true });
mkdirSync(folder, { recursive: true });
post('Inn', 'interaction', ['inn-before.mp4'], { thing: 'inn', tag: 'Buildings' });
post('Five trees', 'still', ['trees.jpg'], { thing: 'trees', tag: 'Trees', doubts: ['The two pines look the same', 'The trunks are too straight'] });
post('Which maple color?', 'look-around', ['maple-1.glb', 'maple-2.glb', 'maple-3.glb'], { thing: 'maple', tag: 'Trees' });
post('Which bell rings when the inn door opens?', 'sound', ['bell-1.mp3', 'bell-2.mp3', 'bell-3.mp3'], { thing: 'bell', tag: 'Sounds' });
post('Inn', 'interaction', ['inn.glb'], { thing: 'inn', tag: 'Buildings', say: ['The chimney stands in the roof, and the door opens.'], doubts: ['The roof looks too thin', 'The walls are too plain', 'The inside is empty'] });
const server = spawn(process.execPath, [STUDIO, 'serve', '--port', values.port], { cwd: folder, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill());
}
