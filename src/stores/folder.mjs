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
    const list = this.#list();
    const known = list.find((one) => one.root === root);
    if (known !== undefined) {
      return known.key;
    }
    const name = basename(root);
    const wanted = keyOf(name);
    let key = wanted;
    for (let number = 2; list.some((one) => one.key === key); number += 1) {
      key = `${wanted}-${number}`;
    }
    mkdirSync(home(), { recursive: true });
    const draft = join(home(), `${LIST}.${process.pid}`);
    writeFileSync(draft, `${JSON.stringify([...list, { key, name, root }], null, 2)}\n`);
    renameSync(draft, join(home(), LIST));
    return key;
  }

  // The project of a folder that holds posts, or nothing. A folder from before the list joins it here.
  find(folder) {
    return existsSync(join(folder, FOLDER, RECORDS)) ? this.join(folder) : undefined;
  }

  // A folder that is gone is skipped, and is back once the folder is.
  async projects() {
    return this.#list().filter(({ root }) => existsSync(join(root, FOLDER, RECORDS))).map(({ key, name }) => ({ key, name }));
  }

  async version() {
    return (await this.projects()).map(({ key }) => [key, ...[RECORDS, COMMENTS].map((file) => stamp(this.#path(key, file)))].join(':')).join('/') || 'none';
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
    const id = lines(join(root, RECORDS)).length + 1;
    const media = mediaNames(id, files);
    files.forEach((file, index) => copyFileSync(file, join(root, 'media', media[index])));
    append(join(root, RECORDS), { id, at: new Date().toISOString(), ...post, media });
    this.join(folder);
    return id;
  }

  async addRecord(project, record) {
    append(this.#path(project, RECORDS), { id: lines(this.#path(project, RECORDS)).length + 1, ...record });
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

  async sizeOf(project, name) {
    const path = this.#path(project, 'media', name);
    return existsSync(path) ? statSync(path).size : undefined;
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
