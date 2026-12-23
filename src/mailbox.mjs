// The command line's way to the online mailbox: the same calls an agent makes on its own machine, over HTTPS.
import { spawnSync } from 'node:child_process';
import { openAsBlob, statSync } from 'node:fs';
import { Refusal } from './desk.mjs';

const MEDIA_CAP = 100_000_000;
const LOOPBACK = ['localhost', '127.0.0.1'];

// Node takes a proxy from the environment only when told to as it starts, so behind one the call starts itself again.
export function isHandedOver(address) {
  if (address?.startsWith('http://') || !process.env.HTTPS_PROXY || process.env.NODE_USE_ENV_PROXY !== undefined) {
    return false;
  }
  const { status } = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: { ...process.env, NODE_USE_ENV_PROXY: '1' } });
  process.exitCode = status ?? 1;
  return true;
}

// The mailbox could not be reached or failed, which another try can mend.
export class Unreachable extends Refusal {}

export class Mailbox {
  constructor(address, project) {
    this.address = URL.canParse(address) ? new URL(address) : undefined;
    if (this.address === undefined || (this.address.protocol !== 'https:' && !LOOPBACK.includes(this.address.hostname))) {
      throw new Refusal('STUDIO_MAILBOX is the https address of the mailbox');
    }
    this.project = project;
  }

  // Without STUDIO_KEY the request goes out bare, for a proxy that adds the key where the agent never sees it.
  async #call(method, path, { value, file, headers = {} } = {}) {
    const key = process.env.STUDIO_KEY;
    let answer;
    try {
      answer = await fetch(new URL(`/api/${this.project.key}/${path}`, this.address), {
        method,
        redirect: 'error',
        headers: { 'x-studio-project': encodeURIComponent(this.project.name), ...(key ? { authorization: `Bearer ${key}` } : {}), ...(value ? { 'content-type': 'application/json' } : {}), ...headers },
        body: value ? JSON.stringify(value) : file,
      });
    } catch (error) {
      throw new Unreachable(`the mailbox does not answer: ${error.cause?.code ?? error.cause?.message ?? error.message}`);
    }
    const result = await answer.json().catch(() => ({}));
    if (answer.status === 401) {
      throw new Refusal('the mailbox does not know this key. The director gives a key, set as STUDIO_KEY or as a network secret of the environment');
    }
    if (answer.status >= 500) {
      throw new Unreachable(result.error ?? `the mailbox answers ${answer.status}`);
    }
    if (!answer.ok) {
      throw new Refusal(result.error ?? `the mailbox answers ${answer.status}`);
    }
    return result;
  }

  // The post shows once all of its media has arrived.
  async post(post, files) {
    const large = files.find((file) => statSync(file).size > MEDIA_CAP);
    if (large !== undefined) {
      throw new Refusal(`${large} is over ${MEDIA_CAP / 1_000_000} MB, the most the mailbox takes in one file`);
    }
    const { id, media } = await this.#call('POST', 'posts', { value: { ...post, media: files } });
    for (const [index, name] of media.entries()) {
      await this.#call('PUT', `media/${name}`, { file: await openAsBlob(files[index]), headers: { 'content-type': 'application/octet-stream' } });
    }
    await this.#call('POST', `posts/${id}/show`, { value: {} });
    return id;
  }

  async tell(note) {
    return (await this.#call('POST', 'tell', { value: note })).id;
  }

  drop(thing) {
    return this.#call('POST', 'drop', { value: { thing } });
  }

  remove(what) {
    return this.#call('POST', 'remove', { value: what });
  }

  clean(days) {
    return this.#call('POST', 'clean', { value: { days } });
  }

  comments(isAll) {
    return this.#call('POST', 'comments', { value: { isAll } });
  }

  confirm(upTo) {
    return this.#call('POST', 'heard', { value: { upTo } });
  }

  looks() {
    return this.#call('GET', 'looks');
  }
}
