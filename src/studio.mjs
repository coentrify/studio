#!/usr/bin/env node
// Coentrify Studio: what was made, one thing at a time, for the director to judge by typing or talking.
//
// usage: studio post --title <text> --rung <still|sound|look-around|interaction|walkthrough> --media <file>...
//                    [--say <line>]... [--tag <kind>]... [--doubt <text>]... [--thing <name>]
//        studio drop --thing <name>
//        studio serve [--port <port>]
//        studio comments [--all]
//        studio looks
//        studio export <folder>
//
// Run from the root of the project. The posts, their media and the comments stand in .studio/, which git ignores.
// Several --media make a choice between versions, told apart by their numbers and nothing else.
// Each --doubt is a flaw the maker suspects, for the director to confirm with a tap.
// A post with the thing of an earlier one is its new take, and stands in its place with what was said about the earlier.
// The page is served on this machine alone. "comments" prints the comments no call has printed before, and "looks" what
// was on screen when, to lay beside a call's record. "export" writes the page as files, to publish it elsewhere.
import { appendFileSync, copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, extname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { Exit } from './exit.mjs';

const FOLDER = '.studio';
const MEDIA = join(FOLDER, 'media');
const POSTS = join(FOLDER, 'posts.jsonl');
const COMMENTS = join(FOLDER, 'comments.jsonl');
const LOOKS = join(FOLDER, 'looks.jsonl');
const READ = join(FOLDER, 'comments-read');
const PAGE = fileURLToPath(new URL('./page/index.html', import.meta.url));
const RULE = '(The Proof Ladder)';
const USAGE =
  'usage: studio post --title <text> --rung <still|sound|look-around|interaction|walkthrough> --media <file>... [--say <line>]... [--tag <kind>]... [--doubt <text>]... [--thing <name>]\n' +
  '       studio drop --thing <name>\n' +
  '       studio serve [--port <port>]\n' +
  '       studio comments [--all]\n' +
  '       studio looks\n' +
  '       studio export <folder>';
const STILL = 'still';
const SOUND = 'sound';
const WALKTHROUGH = 'walkthrough';
const RUNGS = [STILL, SOUND, 'look-around', 'interaction', WALKTHROUGH];
const IMAGES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
const VIDEOS = { '.mp4': 'video/mp4', '.webm': 'video/webm' };
const SOUNDS = { '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };
const MODELS = { '.glb': 'model/gltf-binary' };
const TYPES = { ...IMAGES, ...SOUNDS, ...VIDEOS, ...MODELS };
const VERDICTS = { good: 'good', bad: 'not good', new: 'none of them, make new ones', pick: 'this one', off: 'wrong', fine: 'fine after all', open: 'not done yet, brought back' };
const DOUBT_VERDICTS = ['off', 'fine'];
const LOCAL = '127.0.0.1';
const PORT = 4747;
const COMMENT_CAP = 4000;
const BODY_CAP = 20_000;
const RANGE = /^bytes=(\d+)-(\d*)$/;
const PAGE_POLICY = "default-src 'none'; img-src 'self' blob: data:; media-src 'self'; connect-src 'self' blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' https://cdn.jsdelivr.net/npm/three@0.180.0/";

function refuse(message) {
  console.error(`studio: ${message}`);
  throw new Exit(1);
}

const lines = (path) => (existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : []);

// The folder ignores itself, so no project has to add a rule for it.
function ready() {
  mkdirSync(MEDIA, { recursive: true });
  writeFileSync(join(FOLDER, '.gitignore'), '*\n');
}

function post({ title, rung, media, say = [], tag = [], doubt = [], thing }) {
  if (!title?.trim() || !rung || !media?.length) {
    refuse(`a post needs a title, a rung and its media\n${USAGE}`);
  }
  if (!RUNGS.includes(rung)) {
    refuse(`"${rung}" is no rung: ${RUNGS.join(', ')} ${RULE}`);
  }
  const kinds = { [STILL]: IMAGES, [SOUND]: SOUNDS, [WALKTHROUGH]: VIDEOS }[rung] ?? { ...VIDEOS, ...MODELS };
  for (const file of media) {
    if (!existsSync(file)) {
      refuse(`${file} does not exist`);
    }
    if (!(extname(file).toLowerCase() in kinds)) {
      refuse(`the media of a ${rung} is one of ${Object.keys(kinds).join(', ')}, and ${file} is not ${RULE}`);
    }
  }
  const spoken = say.map((line) => line.trim()).filter(Boolean);
  if (rung === WALKTHROUGH && spoken.length === 0) {
    refuse(`a walkthrough is told as well as shown: give each line it says with --say ${RULE}`);
  }
  ready();
  const id = lines(POSTS).length + 1;
  const files = media.map((file, index) => `${id}-${index + 1}${extname(file).toLowerCase()}`);
  media.forEach((file, index) => copyFileSync(file, join(MEDIA, files[index])));
  appendFileSync(POSTS, `${JSON.stringify({ id, at: new Date().toISOString(), title: title.trim(), rung, media: files, say: spoken, tags: tag, doubts: doubt, thing })}\n`);
  console.log(`studio: post ${id}, ${title.trim()}`);
}

// What a comment says in words: its verdict, on the version it is about, or its text.
const inWords = ({ text, verdict, option }) => `${option === undefined ? '' : `version ${option}: `}${[VERDICTS[verdict], text].filter(Boolean).join(', ')}`;

// The newest take of each thing, with the takes before it and what was said about them.
function feed() {
  const all = lines(POSTS);
  const comments = lines(COMMENTS);
  const isLater = (one, other) => one.thing !== undefined && one.thing === other.thing && other.id > one.id;
  const posts = all
    .filter((one) => !one.dropped && !all.some((other) => isLater(one, other)))
    .map((one) => {
      const earlier = all.filter((other) => isLater(other, one));
      const said = comments.filter(({ post: id }) => earlier.some((other) => other.id === id)).map(inWords);
      return { ...one, before: earlier.filter((other) => !other.dropped).reverse().map(({ id, media }) => ({ id, media })), said };
    });
  return { project: basename(process.cwd()), posts, comments };
}

// A thing the director wants gone leaves the page, and stands in the posts so what was said of it keeps its name.
function drop(thing) {
  const last = lines(POSTS).findLast((one) => one.thing !== undefined && one.thing === thing);
  if (last === undefined || last.dropped) {
    refuse(`no post holds the thing "${thing}"`);
  }
  appendFileSync(POSTS, `${JSON.stringify({ id: lines(POSTS).length + 1, at: new Date().toISOString(), title: last.title, thing, dropped: true, media: [], doubts: [] })}\n`);
  console.log(`studio: ${last.title} is dropped`);
}

function printLooks() {
  const titles = new Map(lines(POSTS).map(({ id, title }) => [id, title]));
  for (const { post: id, at } of lines(LOOKS)) {
    console.log(`- ${at.slice(0, 19).replace('T', ' ')} UTC, post ${id}, ${titles.get(id)}`);
  }
}

function exportTo(folder) {
  if (folder === undefined || existsSync(folder)) {
    refuse('an export goes to a folder that does not exist yet');
  }
  const { project, posts } = feed();
  mkdirSync(join(folder, 'media'), { recursive: true });
  copyFileSync(PAGE, join(folder, 'index.html'));
  writeFileSync(join(folder, 'feed.json'), JSON.stringify({ project, posts, comments: [] }));
  for (const file of posts.flatMap(({ media, before }) => [...media, ...before.flatMap((take) => take.media)])) {
    copyFileSync(join(MEDIA, file), join(folder, 'media', file));
  }
  console.log(`studio: ${posts.length} posts in ${folder}`);
}

function printComments(all) {
  const every = lines(COMMENTS);
  const read = !all && existsSync(READ) ? Number(readFileSync(READ, 'utf8')) : 0;
  const titles = new Map(lines(POSTS).map(({ id, title }) => [id, title]));
  for (const comment of every.slice(read)) {
    const { post: id, at } = comment;
    console.log(`- post ${id}, ${titles.get(id)}, ${at.slice(0, 16).replace('T', ' ')} UTC: ${inWords(comment).replace(/\s+/g, ' ')}`);
  }
  if (every.length === read || every.length === 0) {
    console.log(`studio: no ${all ? '' : 'new '}comments`);
  }
  if (every.length) {
    writeFileSync(READ, String(every.length));
  }
}

function send(response, status, type, body) {
  response.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': PAGE_POLICY });
  response.end(body);
}

const sendJson = (response, status, value) => send(response, status, 'application/json', JSON.stringify(value));

// Serves a file whole or by the range a video player asks for, which Safari needs to play at all.
function sendMedia(request, response, name) {
  const known = lines(POSTS).some(({ media }) => media.includes(name));
  const path = join(MEDIA, name);
  if (!known || !existsSync(path)) {
    return sendJson(response, 404, { error: 'no such media' });
  }
  const { size } = statSync(path);
  const headers = { 'content-type': TYPES[extname(name)], 'accept-ranges': 'bytes', 'x-content-type-options': 'nosniff' };
  const asked = request.headers.range?.match(RANGE);
  if (!asked) {
    response.writeHead(200, { ...headers, 'content-length': size });
    return createReadStream(path).pipe(response);
  }
  const start = Number(asked[1]);
  const end = Math.min(asked[2] === '' ? size - 1 : Number(asked[2]), size - 1);
  if (start > end) {
    response.writeHead(416, { 'content-range': `bytes */${size}` });
    return response.end();
  }
  response.writeHead(206, { ...headers, 'content-length': end - start + 1, 'content-range': `bytes ${start}-${end}/${size}` });
  return createReadStream(path, { start, end }).pipe(response);
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > BODY_CAP) {
      return undefined;
    }
  }
  try {
    return JSON.parse(body);
  } catch {
    return undefined;
  }
}

// Keeps a comment or a look on a post, as one line in its file.
async function take(request, response, file, isComment) {
  // Another site open in the same browser can post a form here, though never as JSON from this origin.
  const from = request.headers.origin;
  if (request.headers['content-type'] !== 'application/json' || (from !== undefined && from !== `http://${request.headers.host}`)) {
    return sendJson(response, 403, { error: 'only the page itself can write' });
  }
  const body = await readBody(request);
  const about = lines(POSTS).find(({ id }) => id === body?.post);
  const text = typeof body?.text === 'string' ? body.text.trim() : undefined;
  const { verdict, option } = body ?? {};
  const isAboutDoubt = DOUBT_VERDICTS.includes(verdict);
  const says = isAboutDoubt ? Boolean(about?.doubts.includes(text)) : verdict === undefined ? Boolean(text) && text.length <= COMMENT_CAP : Object.hasOwn(VERDICTS, verdict);
  const isOption = option === undefined || (Number.isInteger(option) && option >= 1 && option <= about?.media.length);
  if (about === undefined || !isOption || (isComment && !says)) {
    return sendJson(response, 400, { error: 'a comment needs a post, and some words or a verdict' });
  }
  const taken = { post: about.id, at: new Date().toISOString(), ...(isComment ? { verdict, text: verdict === undefined || isAboutDoubt ? text : undefined } : {}), option };
  appendFileSync(file, `${JSON.stringify(taken)}\n`);
  return sendJson(response, 201, taken);
}

function serve(port) {
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    refuse('a port is a number from 0 to 65535');
  }
  ready();
  const server = createServer((request, response) => {
    // A page elsewhere can point a name of its own at this machine, so only the machine's own names are answered.
    const { port: own } = server.address();
    if (![`localhost:${own}`, `${LOCAL}:${own}`].includes(request.headers.host)) {
      return sendJson(response, 403, { error: 'the feed answers on localhost alone' });
    }
    const { pathname } = new URL(request.url, `http://${LOCAL}`);
    if (request.method === 'POST' && pathname === '/comments') {
      return take(request, response, COMMENTS, true);
    }
    if (request.method === 'POST' && pathname === '/looks') {
      return take(request, response, LOOKS, false);
    }
    if (request.method !== 'GET') {
      return sendJson(response, 405, { error: 'no such call' });
    }
    if (pathname === '/') {
      return send(response, 200, 'text/html; charset=utf-8', readFileSync(PAGE));
    }
    if (pathname === '/feed.json') {
      return sendJson(response, 200, feed());
    }
    if (pathname.startsWith('/media/')) {
      return sendMedia(request, response, pathname.slice('/media/'.length));
    }
    return sendJson(response, 404, { error: 'no such page' });
  });
  server.on('error', (error) => {
    console.error(`studio: ${error.code === 'EADDRINUSE' ? `port ${port} is taken, give another with --port` : error.message}`);
    process.exitCode = 1;
  });
  server.listen(port, LOCAL, () => console.log(`studio: http://localhost:${server.address().port}`));
}

function main() {
  let parsed;
  try {
    parsed = parseArgs({
      allowPositionals: true,
      options: {
        title: { type: 'string' },
        rung: { type: 'string' },
        media: { type: 'string', multiple: true },
        say: { type: 'string', multiple: true },
        tag: { type: 'string', multiple: true },
        doubt: { type: 'string', multiple: true },
        thing: { type: 'string' },
        port: { type: 'string' },
        all: { type: 'boolean' },
      },
    });
  } catch (error) {
    refuse(`${error.message}\n${USAGE}`);
  }
  const { values, positionals } = parsed;
  const [command, ...rest] = positionals;
  if (rest.length > (command === 'export' ? 1 : 0) || !['post', 'drop', 'serve', 'comments', 'looks', 'export'].includes(command)) {
    refuse(`no such call\n${USAGE}`);
  }
  if (command === 'post') {
    post(values);
  } else if (command === 'drop') {
    drop(values.thing);
  } else if (command === 'serve') {
    serve(Number(values.port ?? PORT));
  } else if (command === 'looks') {
    printLooks();
  } else if (command === 'export') {
    exportTo(rest[0]);
  } else {
    printComments(values.all);
  }
}

if (process.argv[1] !== undefined && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  main();
}
