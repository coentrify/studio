// Answers a request for the page, its feed and its media, and takes what the director says. The server on this machine
// and the online mailbox both answer through here, each with its own store.
import { feedOf, isOptionOf, parseAddress, parseComment, typeOf } from './format.mjs';

export const DIRECTOR = 'director';
export const AGENT = 'agent';
const BODY_CAP = 20_000;
const RANGE = /^bytes=(\d+)-(\d*)$/;
const PAGE_POLICY =
  "default-src 'none'; img-src 'self' blob: data:; media-src 'self'; connect-src 'self' blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' https://cdn.jsdelivr.net/npm/three@0.180.0/; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";

const SAFE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
export const html = (text, status = 200, headers = {}) => new Response(text, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': PAGE_POLICY, ...SAFE, ...headers } });
export const json = (value, status = 200, headers = {}) => new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...SAFE, ...headers } });

// Another site open in the same browser can post a form here, though never as JSON from this origin.
export const isOwnWrite = (request) => {
  const origin = request.headers.get('origin');
  return request.headers.get('content-type') === 'application/json' && (origin === null || origin === new URL(request.url).origin);
};

export async function readJson(request, cap = BODY_CAP) {
  let text = '';
  const decoder = new TextDecoder();
  for await (const chunk of request.body ?? []) {
    text += decoder.decode(chunk, { stream: true });
    if (text.length > cap) {
      return undefined;
    }
  }
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

// The whole feed is read only when something changed since the page last asked.
async function sendFeed(request, store) {
  const tag = `"${await store.version()}"`;
  const headers = { etag: tag, 'cache-control': 'private, no-cache' };
  if (request.headers.get('if-none-match')?.replace(/^W\//, '') === tag) {
    return new Response(null, { status: 304, headers });
  }
  const projects = await Promise.all((await store.projects()).map(async (project) => ({ ...project, records: await store.records(project.key), comments: await store.comments(project.key) })));
  return json(feedOf(projects), 200, headers);
}

// Sends a file whole or by the range a video player asks for, which Safari needs to play at all.
async function sendMedia(request, store, path) {
  const [project, name, ...rest] = path.split('/');
  const isKnown = rest.length === 0 && name !== undefined && (await store.projects()).some(({ key }) => key === project) && (await store.records(project)).some(({ media }) => media.includes(name));
  const size = isKnown ? await store.sizeOf(project, name) : undefined;
  if (size === undefined) {
    return json({ error: 'no such media' }, 404);
  }
  const headers = { 'content-type': typeOf(name), 'accept-ranges': 'bytes', 'cache-control': 'private, max-age=3600', ...SAFE };
  const asked = request.headers.get('range')?.match(RANGE);
  if (!asked) {
    return new Response(await store.media(project, name, 0, size), { headers: { ...headers, 'content-length': String(size) } });
  }
  const start = Number(asked[1]);
  const end = Math.min(asked[2] === '' ? size - 1 : Number(asked[2]), size - 1);
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  }
  return new Response(await store.media(project, name, start, end - start + 1), { status: 206, headers: { ...headers, 'content-length': String(end - start + 1), 'content-range': `bytes ${start}-${end}/${size}` } });
}

// Keeps a comment or a look on the project its post belongs to.
async function take(request, store, isComment) {
  if (!isOwnWrite(request)) {
    return json({ error: 'only the page itself can write' }, 403);
  }
  const body = await readJson(request);
  const address = parseAddress(body?.post);
  const isProject = address !== undefined && (await store.projects()).some(({ key }) => key === address.project);
  const about = isProject ? (await store.records(address.project)).find(({ id, dropped }) => id === address.id && !dropped) : undefined;
  const says = about && (isComment ? parseComment(about, body) : isOptionOf(about, body.option) && { option: body.option });
  if (!says) {
    return json({ error: 'a comment needs a post, and some words or a verdict' }, 400);
  }
  const taken = { post: about.id, at: new Date().toISOString(), ...says };
  await (isComment ? store.addComment(address.project, taken) : store.addLook(address.project, taken));
  return json({ ...taken, post: body.post }, 201);
}

// The answer to a request of the director's or of an agent's, or nothing where the path is none of the page's.
export async function respond(request, { store, page, role }) {
  const { pathname } = new URL(request.url);
  const isWrite = pathname === '/comments' || pathname === '/looks';
  if (request.method === 'POST' && isWrite) {
    return role === DIRECTOR ? take(request, store, pathname === '/comments') : json({ error: 'a verdict is the director\'s' }, 403);
  }
  if (request.method !== 'GET') {
    return json({ error: 'no such call' }, 405);
  }
  if (pathname === '/') {
    return html(await page());
  }
  if (pathname === '/feed.json') {
    return sendFeed(request, store);
  }
  if (pathname.startsWith('/media/')) {
    return sendMedia(request, store, pathname.slice('/media/'.length));
  }
  return json({ error: 'no such page' }, 404);
}
