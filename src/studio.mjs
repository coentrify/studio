#!/usr/bin/env node
// Coentrify Studio: what was made, one thing at a time, for the director to judge by typing or talking.
//
// Run from the root of the project whose work is judged. Its posts, their media and the comments stand in .studio/,
// which git ignores, or in the online mailbox where STUDIO_MAILBOX names one. "serve" shows every project of this
// machine on one page, served on this machine alone. "comments" prints what no call has printed before, and with
// --wait it waits for the next word, so an agent that runs it in the background is woken by it. "export" writes the
// page as files, to publish it elsewhere.
import { copyFileSync, existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { clean, drop, readComments, readLooks, Refusal, remove } from './desk.mjs';
import { Exit } from './exit.mjs';
import { feedOf, inWords, keyOf, LINK, linkOf, MAKING, NEW_ASK, NEWS, NEXT, parseNote, parsePost } from './format.mjs';
import { isHandedOver, Mailbox, Unreachable } from './mailbox.mjs';
import { serve } from './serve.mjs';
import { FolderStore } from './stores/folder.mjs';

const PAGE = fileURLToPath(new URL('./page/index.html', import.meta.url));
const USAGE = `usage: studio post --title <text> --rung <still|sound|look-around|interaction|walkthrough> --media <file>... [--say <line>]... [--tag <kind>]... [--doubt <text>]... [--thing <name>] [--news | --waits]
       studio making --thing <name> [--title <text>] [--say <line>]... [--tag <kind>]
       studio next --thing <name> [--title <text>] [--say <line>]...
       studio tell --title <text> [--say <line>]... [--thing <name>] [--waits]
       studio link --title <name> [--to <address>]
       studio drop --thing <name>
       studio remove --thing <name> | --post <number>
       studio clean --days <number>
       studio serve [--port <port>]
       studio comments [--all] [--wait <minutes>]
       studio looks
       studio export <folder>`;
const PORT = 4747;
const LOOK_MS = 2000;
const MAILBOX_LOOK_MS = 20_000;
const WAIT_CAP_MINUTES = 24 * 60;
const MINUTE_MS = 60_000;

function refuse(message) {
  console.error(`studio: ${message}`);
  throw new Exit(1);
}

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// The same calls on the project of a folder on this machine.
function folderDesk(folder) {
  const store = new FolderStore();
  const project = store.find(folder);
  const orNone = (call, none) => (project === undefined ? none() : call());
  const refuseEmpty = () => { throw new Refusal('this project has no posts'); };
  return {
    post: async (post, files) => store.addPost(folder, post, files),
    tell: async (note) => store.addPost(folder, note, []),
    drop: (thing) => orNone(() => drop(store, project, thing), refuseEmpty),
    remove: (what) => orNone(() => remove(store, project, what), refuseEmpty),
    clean: (days) => orNone(() => clean(store, project, days), () => []),
    comments: (isAll) => orNone(() => readComments(store, project, isAll), () => ({ comments: [], upTo: 0, isBehind: false })),
    confirm: async (upTo) => orNone(() => store.markRead(project, upTo), () => {}),
    looks: () => orNone(() => readLooks(store, project), () => []),
  };
}

function mailboxDesk(folder) {
  const name = process.env.STUDIO_PROJECT ?? basename(folder);
  return new Mailbox(process.env.STUDIO_MAILBOX, { key: keyOf(name), name });
}

async function post(desk, { title, rung, media = [], say, tag, doubt, thing, news: isNews, waits }) {
  const { error, isUsage, post: whole } = parsePost({ title, rung, media, say, tags: tag, doubts: doubt, thing, isNews, waits });
  if (error !== undefined) {
    refuse(isUsage ? `${error}\n${USAGE}` : error);
  }
  const missing = media.find((file) => !existsSync(file));
  if (missing !== undefined) {
    refuse(`${missing} does not exist`);
  }
  console.log(`studio: post ${await desk.post(whole, media)}, ${whole.title}`);
}

// Tells the director what an agent is making, what comes next, or any news. With --waits the work stands still until
// the director answers.
const tell = (kind) => async (desk, { title, thing, say, tag, waits, to }) => {
  const { error, note } = parseNote({ kind, title, thing, say, tags: tag, waits, to });
  if (error !== undefined) {
    refuse(`${error}\n${USAGE}`);
  }
  await desk.tell(note);
  console.log(`studio: told, ${note.title}`);
};

// A link without an address leaves the page.
async function link(desk, values) {
  if (values.to === undefined && values.title !== undefined) {
    await desk.drop(linkOf(values.title));
    console.log(`studio: the link ${values.title} is gone`);
    return;
  }
  await tell(LINK)(desk, values);
}

async function printComments(desk, { all: isAll = false, wait: minutes }) {
  const until = Date.now() + numberOf('--wait', minutes ?? '0', WAIT_CAP_MINUTES) * MINUTE_MS;
  // A connection that drops while waiting is tried again, and only the last look says that it failed.
  const look = () => desk.comments(isAll).catch((error) => {
    if (error instanceof Unreachable && Date.now() < until) {
      return { comments: [] };
    }
    throw error;
  });
  let { comments, upTo, isBehind } = await look();
  while (comments.length === 0 && Date.now() < until) {
    await wait(Math.min(desk instanceof Mailbox ? MAILBOX_LOOK_MS : LOOK_MS, Math.max(0, until - Date.now())));
    if (isBehind) {
      await desk.confirm(upTo);
    }
    ({ comments, upTo, isBehind } = await look());
  }
  for (const comment of comments) {
    console.log(`- ${comment.post === NEW_ASK ? 'a new ask' : `post ${comment.post}, ${comment.title}`}, ${comment.at.slice(0, 16).replace('T', ' ')} UTC: ${inWords(comment).replace(/\s+/g, ' ')}`);
  }
  if (comments.length === 0) {
    console.log(`studio: no ${isAll ? '' : 'new '}comments`);
  }
  if (isBehind) {
    await desk.confirm(upTo);
  }
}

async function printLooks(desk) {
  for (const { post: id, at, title } of await desk.looks()) {
    console.log(`- ${at.slice(0, 19).replace('T', ' ')} UTC, post ${id}, ${title}`);
  }
}

function numberOf(name, text, cap) {
  const number = Number(text);
  if (text === undefined || text.trim() === '' || !Number.isInteger(number) || number < 0 || number > cap) {
    refuse(`${name} is a whole number from 0 to ${cap}`);
  }
  return number;
}

async function removeThing(desk, { thing, post: id }) {
  if ((thing === undefined) === (id === undefined)) {
    refuse(`name one thing or one post to remove\n${USAGE}`);
  }
  const { title, files } = await desk.remove(thing === undefined ? { post: numberOf('--post', id, Number.MAX_SAFE_INTEGER) } : { thing });
  console.log(`studio: ${title} is removed, with ${files} files`);
}

async function cleanUp(desk, days) {
  const removed = await desk.clean(numberOf('--days', days, 36_500));
  console.log(`studio: ${removed.length} things judged done are removed${removed.map(({ title }) => `\n- ${title}`).join('')}`);
}

function serveAll(port) {
  const store = new FolderStore();
  store.find(process.cwd());
  serve({
    store,
    pagePath: PAGE,
    port: numberOf('--port', port ?? String(PORT), 65_535),
    onError(error) {
      console.error(`studio: ${error.code === 'EADDRINUSE' ? `port ${port ?? PORT} is taken, give another with --port` : error.message}`);
      process.exitCode = 1;
    },
  });
}

// Writes the page with the posts of this project, without what was said, which stays here.
async function exportTo(folder) {
  if (folder === undefined || existsSync(folder)) {
    refuse('an export goes to a folder that does not exist yet');
  }
  const store = new FolderStore();
  const key = store.find(process.cwd());
  const projects = (await store.projects()).filter((one) => one.key === key);
  const feed = feedOf(await Promise.all(projects.map(async (one) => ({ ...one, records: await store.records(key), comments: await store.comments(key) }))));
  mkdirSync(join(folder, 'media', key ?? ''), { recursive: true });
  copyFileSync(PAGE, join(folder, 'index.html'));
  writeFileSync(join(folder, 'feed.json'), JSON.stringify({ ...feed, comments: [] }));
  for (const file of feed.posts.flatMap(({ media, before }) => [...media, ...before.flatMap((take) => take.media)])) {
    copyFileSync(store.pathOf(file), join(folder, 'media', file));
  }
  console.log(`studio: ${feed.posts.length} posts in ${folder}`);
}

const COMMANDS = {
  post,
  making: tell(MAKING),
  next: tell(NEXT),
  tell: tell(NEWS),
  link,
  drop: async (desk, { thing }) => {
    if (thing === undefined) {
      refuse(`name the thing to drop\n${USAGE}`);
    }
    console.log(`studio: ${(await desk.drop(thing)).title} is dropped`);
  },
  remove: removeThing,
  clean: (desk, { days }) => cleanUp(desk, days),
  comments: printComments,
  looks: printLooks,
};
const HERE = { serve: ({ port }) => serveAll(port), export: (_, folder) => exportTo(folder) };

function parse() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        title: { type: 'string' },
        rung: { type: 'string' },
        media: { type: 'string', multiple: true },
        say: { type: 'string', multiple: true },
        tag: { type: 'string', multiple: true },
        doubt: { type: 'string', multiple: true },
        thing: { type: 'string' },
        post: { type: 'string' },
        days: { type: 'string' },
        port: { type: 'string' },
        wait: { type: 'string' },
        to: { type: 'string' },
        all: { type: 'boolean' },
        news: { type: 'boolean' },
        waits: { type: 'boolean' },
      },
    });
  } catch (error) {
    return refuse(`${error.message}\n${USAGE}`);
  }
}

async function main() {
  const { values, positionals: [command, ...rest] } = parse();
  if (rest.length > (command === 'export' ? 1 : 0) || !(Object.hasOwn(COMMANDS, command ?? '') || Object.hasOwn(HERE, command ?? ''))) {
    refuse(`no such call\n${USAGE}`);
  }
  if (Object.hasOwn(HERE, command)) {
    await HERE[command](values, rest[0]);
    return;
  }
  const address = process.env.STUDIO_MAILBOX;
  const isOnline = Boolean(address);
  if (isOnline && isHandedOver(address)) {
    return;
  }
  try {
    await COMMANDS[command](isOnline ? mailboxDesk(process.cwd()) : folderDesk(process.cwd()), values);
  } catch (error) {
    if (error instanceof Refusal) {
      refuse(error.message);
    }
    throw error;
  }
}

if (process.argv[1] !== undefined && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  await main();
}
