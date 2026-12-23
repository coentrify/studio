// Keeps the posts, their media and what was said on this machine: each project in its own .studio/ folder, and a list
// in the home folder that names the projects, so one page shows them all.
import { appendFileSync, copyFileSync, createReadStream, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { Readable } from 'node:stream';
import { keyOf, mediaNames } from '../format.mjs';

const FOLDER = '.studio';
const LIST = 'projects.json';
const RECORDS = 'posts.jsonl';
const COMMENTS = 'comments.jsonl';
const LOOKS = 'looks.jsonl';
const READ = 'comments-read';

const home = () => process.env.STUDIO_HOME ?? join(homedir(), '.coentrify-studio');
const lines = (path) => (existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line)) : []);
const append = (path, value) => appendFileSync(path, `${JSON.stringify(value)}\n`);
const stamp = (path) => (existsSync(path) ? `${statSync(path).size}.${Math.round(statSync(path).mtimeMs)}` : '-');

const LOCK = 'lock';
const LOCK_LOOK_MS = 20;
const LOCK_STALE_MS = 10_000;

// Runs one write at a time in a folder, whichever process asks. A lock left by a run that died is taken over.
function alone(folder, write) {
  const lock = join(folder, LOCK);
  while (!takes(lock)) {
    if (Date.now() - (statSync(lock, { throwIfNoEntry: false })?.mtimeMs ?? Date.now()) > LOCK_STALE_MS) {
      rmSync(lock, { recursive: true, force: true });
    } else {
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, LOCK_LOOK_MS);
    }
  }
  try {
    return write();
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}
function takes(lock) {
  try {
    mkdirSync(lock);
    return true;
  } catch (error) {
    if (error.code === 'EEXIST') {
      return false;
    }
    throw error;
  }
}

export class FolderStore {
  #list() {
    const path = join(home(), LIST);
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
  }

  #path(project, ...parts) {
    return join(this.#list().find(({ key }) => key === project).root, FOLDER, ...parts);
  }

  // Puts the project of a folder on the list, once, and gives its key. Two folders of one name get a key each.
  join(folder) {
    const root = realpathSync(folder);
    const known = this.#list().find((one) => one.root === root);
    if (known !== undefined) {
      return known.key;
    }
    mkdirSync(home(), { recursive: true });
    return alone(home(), () => {
      const list = this.#list();
      const name = basename(root);
      const wanted = keyOf(name);
      let key = list.find((one) => one.root === root)?.key ?? wanted;
      for (let number = 2; list.some((one) => one.key === key && one.root !== root); number += 1) {
        key = `${wanted}-${number}`;
      }
      if (!list.some((one) => one.root === root)) {
        const draft = join(home(), `${LIST}.draft`);
        writeFileSync(draft, `${JSON.stringify([...list, { key, name, root }], null, 2)}\n`);
        renameSync(draft, join(home(), LIST));
      }
      return key;
    });
  }

  // The project of a folder that holds posts, or nothing. A folder from before the list joins it here.
  find(folder) {
    return existsSync(join(folder, FOLDER, RECORDS)) ? this.join(folder) : undefined;
  }

  // A folder that is gone is skipped, and is back once the folder is.
  async projects() {
    return this.#list().filter(({ root }) => existsSync(join(root, FOLDER, RECORDS))).map(({ key, name }) => ({ key, name }));
  }

  async all() {
    return Promise.all((await this.projects()).map(async (project) => ({ ...project, read: (await this.heard(project.key)).read, records: await this.records(project.key), comments: await this.comments(project.key) })));
  }

  async version() {
    return (await this.projects()).map(({ key }) => [key, ...[RECORDS, COMMENTS, READ].map((file) => stamp(this.#path(key, file)))].join(':')).join('/') || 'none';
  }

  async records(project) {
    return lines(this.#path(project, RECORDS));
  }

  async comments(project) {
    return lines(this.#path(project, COMMENTS));
  }

  async looks(project) {
    return lines(this.#path(project, LOOKS));
  }

  // Adds a post with copies of its files. The .studio/ folder ignores itself, so no project has to add a rule for it.
  addPost(folder, post, files) {
    const root = join(folder, FOLDER);
    mkdirSync(join(root, 'media'), { recursive: true });
    writeFileSync(join(root, '.gitignore'), '*\n');
    const id = alone(root, () => {
      const next = lines(join(root, RECORDS)).length + 1;
      const media = mediaNames(next, files);
      files.forEach((file, index) => copyFileSync(file, join(root, 'media', media[index])));
      append(join(root, RECORDS), { id: next, at: new Date().toISOString(), ...post, media });
      return next;
    });
    this.join(folder);
    return id;
  }

  async addRecords(project, records) {
    alone(this.#path(project), () => {
      const last = lines(this.#path(project, RECORDS)).length;
      records.forEach((record, index) => append(this.#path(project, RECORDS), { id: last + index + 1, ...record }));
    });
  }

  async addComment(project, comment) {
    append(this.#path(project, COMMENTS), comment);
  }

  async addLook(project, look) {
    append(this.#path(project, LOOKS), look);
  }

  // How many comments there are, and how many a call has read.
  async heard(project) {
    const path = this.#path(project, READ);
    return { said: (await this.comments(project)).length, read: existsSync(path) ? Number(readFileSync(path, 'utf8')) : 0 };
  }

  async markRead(project, count) {
    writeFileSync(this.#path(project, READ), String(count));
  }

  // The size of a file a post holds, or nothing for any other name.
  async sizeOf(project, name) {
    const isHeld = (await this.projects()).some(({ key }) => key === project) && (await this.records(project)).some(({ media }) => media.includes(name));
    return isHeld ? statSync(this.#path(project, 'media', name), { throwIfNoEntry: false })?.size : undefined;
  }

  async kept(project, names) {
    return names.filter((name) => existsSync(this.#path(project, 'media', name)));
  }

  async media(project, name, start, length) {
    return length === 0 ? null : Readable.toWeb(createReadStream(this.#path(project, 'media', name), { start, end: start + length - 1 }));
  }

  async deleteMedia(project, names) {
    names.forEach((name) => rmSync(this.#path(project, 'media', name), { force: true }));
  }

  pathOf(address) {
    const [project, name] = address.split('/');
    return this.#path(project, 'media', name);
  }
}
