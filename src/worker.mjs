// The online mailbox, a Cloudflare Worker. The director signs in on the page with a key, and an agent sends its own
// with each call. Whoever comes without a key gets the sign-in page and nothing else.
import page from './page/index.html';
import signInPage from './page/sign-in.html';
import { respondToAgent } from './agent-calls.mjs';
import { CloudflareStore } from './stores/cloudflare.mjs';
import { html, json, respond } from './web.mjs';

const DIRECTOR = 'director';
const AGENT = 'agent';
const COOKIE = '__Host-studio';
const COOKIE_AGE = 400 * 24 * 60 * 60;
const KEY = /^[a-z0-9_-]{20,100}$/i;
const GIGABYTE = 1_000_000_000;

// The database holds the hash of a key alone, so whoever reads the database holds no key.
async function roleOf(store, key) {
  if (key === undefined || !KEY.test(key)) {
    return undefined;
  }
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return store.roleOf([...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, '0')).join(''));
}

const bearerOf = (request) => request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
const cookieOf = (request) => request.headers.get('cookie')?.split('; ').find((one) => one.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);

async function signIn(request, store, url) {
  if (request.headers.get('origin') !== url.origin || !(Number(request.headers.get('content-length') ?? Number.NaN) <= 1000)) {
    return html(signInPage, 403);
  }
  const key = new URLSearchParams(await request.text()).get('key')?.trim();
  if ((await roleOf(store, key)) !== DIRECTOR) {
    return html(signInPage.replace('<p id="wrong" hidden>', '<p id="wrong">'), 401);
  }
  return new Response(null, { status: 303, headers: { location: '/', 'cache-control': 'no-store', 'set-cookie': `${COOKIE}=${key}; Path=/; Max-Age=${COOKIE_AGE}; Secure; HttpOnly; SameSite=Lax` } });
}

async function answer(request, env) {
  const url = new URL(request.url);
  const store = new CloudflareStore(env.DB, env.MEDIA);
  if (url.pathname.startsWith('/api/')) {
    return (await roleOf(store, bearerOf(request))) === AGENT ? respondToAgent(request, { store, storageCap: env.STORAGE_CAP_GB * GIGABYTE }) : json({ error: 'no key' }, 401);
  }
  if (request.method === 'POST' && url.pathname === '/sign-in') {
    return signIn(request, store, url);
  }
  if ((await roleOf(store, cookieOf(request))) === DIRECTOR) {
    return respond(request, { store, page: () => page });
  }
  return url.pathname === '/' ? html(signInPage, 401) : json({ error: 'no key' }, 401);
}

export default {
  async fetch(request, env) {
    try {
      return await answer(request, env);
    } catch (error) {
      console.error(error);
      return json({ error: 'the mailbox failed, try again' }, 500);
    }
  },
};
