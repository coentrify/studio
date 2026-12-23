// What an agent does with the things of one project, on whichever store holds them.
import { doneAt, isQuiet, NEW_ASK, thingsOf } from './format.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;

export class Refusal extends Error {}

const now = () => new Date().toISOString();

function endOf({ title, thing, id }, isRemoved) {
  return { at: now(), title, ...(thing === undefined ? { of: id } : { thing }), dropped: true, ...(isRemoved ? { removed: true } : {}), media: [], doubts: [] };
}

function takesOf(records, { thing, post }) {
  const named = post === undefined ? undefined : records.find(({ id, dropped }) => id === post && !dropped);
  const name = thing ?? named?.thing;
  return name === undefined ? records.filter((one) => named !== undefined && (one.id === named.id || one.of === named.id)) : records.filter((one) => one.thing === name);
}

// A thing the director wants gone leaves the page, and stays in the records so what was said of it keeps its name.
export async function drop(store, project, thing) {
  const last = takesOf(await store.records(project), { thing }).at(-1);
  if (last === undefined || last.dropped) {
    throw new Refusal(`no post holds the thing "${thing}"`);
  }
  await store.addRecords(project, [endOf(last, false)]);
  return { title: last.title };
}

// Takes things off the page and their media out of the storage, in a few calls however many there are. The records
// come first, so a run that stops halfway leaves media no page shows, which the next one removes.
async function end(store, project, things) {
  const open = things.filter((takes) => !takes.at(-1).removed);
  if (open.length > 0) {
    await store.addRecords(project, open.map((takes) => endOf(takes.at(-1).of === undefined ? takes.at(-1) : takes[0], true)));
  }
  await store.deleteMedia(project, things.flatMap((takes) => takes.flatMap(({ media }) => media)));
}

// Takes a thing off the page and its media, every take's, out of the storage for good.
export async function remove(store, project, what) {
  const takes = takesOf(await store.records(project), what);
  const last = takes.findLast(({ dropped }) => !dropped);
  const media = await store.kept(project, takes.flatMap((take) => take.media));
  if (last === undefined || (takes.at(-1).removed && media.length === 0)) {
    throw new Refusal(what.thing === undefined ? `no post ${what.post} to remove` : `no post holds the thing "${what.thing}"`);
  }
  await end(store, project, [takes]);
  return { title: last.title, files: media.length };
}

// The media of things removed earlier, which stays behind only where that run stopped halfway.
function mediaLeft(records) {
  const removed = records.filter((one) => one.removed);
  return records.filter((one) => removed.some((last) => one.id < last.id && (last.of === undefined ? one.thing === last.thing : one.id === last.of))).flatMap(({ media }) => media);
}

// Removes every thing that was judged done longer ago than the days given.
export async function clean(store, project, days) {
  const before = new Date(Date.now() - days * DAY_MS).toISOString();
  const records = await store.records(project);
  const old = thingsOf(records, await store.comments(project)).filter((thing) => doneAt(thing) < before);
  const left = await store.kept(project, mediaLeft(records));
  if (left.length > 0) {
    await store.deleteMedia(project, left);
  }
  if (old.length > 0) {
    await end(store, project, old.map(({ post }) => takesOf(records, { post: post.id })));
  }
  return old.map(({ post: { title } }) => ({ title }));
}

// The comments no call has read before, or all of them, each with its post's title, and how many there are up to here.
// They count as read once the reader says so, since an answer can get lost on its way.
export async function readComments(store, project, isAll) {
  const { said, read } = await store.heard(project);
  if (!isAll && said <= read) {
    return { comments: [], upTo: said, isBehind: false };
  }
  const every = await store.comments(project);
  const titles = await titlesOf(store, project);
  return { comments: every.slice(isAll ? 0 : read).filter((one) => !isQuiet(one)).map((one) => ({ ...one, title: titles.get(one.post) })), upTo: every.length, isBehind: every.length > read };
}

export async function readLooks(store, project) {
  const titles = await titlesOf(store, project);
  return (await store.looks(project)).map((one) => ({ ...one, title: titles.get(one.post) }));
}

const titlesOf = async (store, project) => new Map([[NEW_ASK, 'something new'], ...(await store.records(project)).map(({ id, title }) => [id, title])]);
