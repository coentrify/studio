// What an agent does with the things of one project, on whichever store holds them.
import { doneAt, thingsOf } from './format.mjs';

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
  await store.addRecord(project, endOf(last, false));
  return { title: last.title };
}

// Takes a thing off the page and its media, every take's, out of the storage for good.
export async function remove(store, project, what) {
  const takes = takesOf(await store.records(project), what);
  const last = takes.findLast(({ dropped }) => !dropped);
  const media = [];
  for (const file of takes.flatMap((take) => take.media)) {
    if ((await store.sizeOf(project, file)) !== undefined) {
      media.push(file);
    }
  }
  if (last === undefined || (takes.at(-1).removed && media.length === 0)) {
    throw new Refusal(what.thing === undefined ? `no post ${what.post} to remove` : `no post holds the thing "${what.thing}"`);
  }
  // The record comes first, so a run that stops halfway leaves media no page shows, which the next one removes.
  if (!takes.at(-1).removed) {
    await store.addRecord(project, endOf(last, true));
  }
  await store.deleteMedia(project, media);
  return { title: last.title, files: media.length };
}

// Removes every thing that was judged done longer ago than the days given.
export async function clean(store, project, days) {
  const before = new Date(Date.now() - days * DAY_MS).toISOString();
  const old = thingsOf(await store.records(project), await store.comments(project)).filter((thing) => doneAt(thing) < before);
  const removed = [];
  for (const { post } of old) {
    removed.push(await remove(store, project, { post: post.id }));
  }
  return removed;
}

// The comments no call has read before, or all of them, each with its post's title.
export async function readComments(store, project, isAll) {
  const { said, read } = await store.heard(project);
  if (!isAll && said <= read) {
    return [];
  }
  const every = await store.comments(project);
  const titles = await titlesOf(store, project);
  if (every.length > read) {
    await store.markRead(project, every.length);
  }
  return every.slice(isAll ? 0 : read).map((one) => ({ ...one, title: titles.get(one.post) }));
}

export async function readLooks(store, project) {
  const titles = await titlesOf(store, project);
  return (await store.looks(project)).map((one) => ({ ...one, title: titles.get(one.post) }));
}

const titlesOf = async (store, project) => new Map((await store.records(project)).map(({ id, title }) => [id, title]));
