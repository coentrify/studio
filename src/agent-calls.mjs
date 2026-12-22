// The calls an agent makes on the online mailbox, each on one project.
import { clean, drop, readComments, readLooks, Refusal, remove } from './desk.mjs';
import { isProjectKey, parsePost, typeOf } from './format.mjs';
import { json, readJson } from './web.mjs';

const POST_CAP = 100_000;
const MEDIA_CAP = 100_000_000;
const NAME_CAP = 100;
const MEDIA_COUNT_CAP = 20;
const DAYS_CAP = 36_500;
const DAY_MS = 24 * 60 * 60 * 1000;

const isWhole = (value) => Number.isInteger(value) && value >= 0;

async function begin({ store, project }, { name, media, ...fields }) {
  const { error, post } = parsePost({ ...fields, media });
  if (error !== undefined || typeof name !== 'string' || !name.trim() || name.length > NAME_CAP || media.length > MEDIA_COUNT_CAP) {
    throw new Refusal(error ?? `a post needs the name of its project, and holds at most ${MEDIA_COUNT_CAP} files`);
  }
  return store.begin(project, name.trim(), post, media);
}

async function show({ store, project }, id) {
  const begun = await store.begun(project, id);
  const sizes = await Promise.all((begun?.media ?? []).map((name) => store.sizeOf(project, name)));
  if (begun === undefined || sizes.includes(undefined)) {
    throw new Refusal(`post ${id} is not waiting to be shown, or its media has not arrived`);
  }
  await store.show(project, id);
  return { id };
}

async function takeMedia({ store, project, storageCap }, request, name) {
  const id = Number(name.match(/^(\d+)-/)?.[1]);
  const begun = Number.isInteger(id) ? await store.begun(project, id) : undefined;
  if (!begun?.media?.includes(name)) {
    throw new Refusal('no post waits for this file');
  }
  const size = Number(request.headers.get('content-length') ?? Number.NaN);
  if (!isWhole(size) || size > MEDIA_CAP) {
    throw new Refusal(`a file is at most ${MEDIA_CAP / 1_000_000} MB, and names its size`);
  }
  if ((await store.stored()) + size > storageCap) {
    throw new Refusal('the mailbox is full. Remove things that were judged, or raise its cap');
  }
  await store.storeMedia(project, name, request.body ?? new Uint8Array(), typeOf(name));
  return { name };
}

async function cleanUp({ store, project }, { days }) {
  if (!isWhole(days) || days > DAYS_CAP) {
    throw new Refusal('a clean takes a whole number of days');
  }
  await store.forgetBegun(project, new Date(Date.now() - DAY_MS).toISOString());
  return clean(store, project, days);
}

const isText = (value) => typeof value === 'string' && value !== '';
const CALLS = {
  posts: begin,
  drop: ({ store, project }, { thing }) => {
    if (!isText(thing)) {
      throw new Refusal('a drop names a thing');
    }
    return drop(store, project, thing);
  },
  remove: ({ store, project }, { thing, post }) => {
    if (isText(thing) === isWhole(post)) {
      throw new Refusal('a remove names one thing or one post');
    }
    return remove(store, project, isText(thing) ? { thing } : { post });
  },
  clean: cleanUp,
  comments: ({ store, project }, { isAll }) => readComments(store, project, isAll === true),
};

async function answer(context, request, [call, name, last]) {
  if (request.method === 'GET' && call === 'looks' && name === undefined) {
    return readLooks(context.store, context.project);
  }
  if (request.method === 'PUT' && call === 'media' && name !== undefined && last === undefined) {
    return takeMedia(context, request, name);
  }
  if (request.method !== 'POST' || request.headers.get('content-type') !== 'application/json') {
    return undefined;
  }
  if (call === 'posts' && last === 'show') {
    return show(context, Number(name));
  }
  if (name !== undefined || !Object.hasOwn(CALLS, call)) {
    return undefined;
  }
  const value = await readJson(request, POST_CAP);
  if (typeof value !== 'object' || value === null) {
    throw new Refusal('the call holds no JSON, or too much of it');
  }
  return CALLS[call](context, value);
}

// Answers /api/<project>/<call>.
export async function respondToAgent(request, { store, storageCap }) {
  const [project, ...path] = new URL(request.url).pathname.split('/').slice(2);
  if (!isProjectKey(project)) {
    return json({ error: 'no such project' }, 404);
  }
  try {
    const result = await answer({ store, project, storageCap }, request, path);
    return result === undefined ? json({ error: 'no such call' }, 404) : json(result);
  } catch (error) {
    if (error instanceof Refusal) {
      return json({ error: error.message }, 400);
    }
    throw error;
  }
}
