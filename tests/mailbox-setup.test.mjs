// What guards the director's account: the setup makes only what is missing, and a full mailbox takes no more media. A
// stand-in answers for wrangler, so no case reaches Cloudflare.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { respondToAgent } from '../src/agent-calls.mjs';

const SCRIPT = fileURLToPath(new URL('../scripts/mailbox.mjs', import.meta.url));
const ONLINE = fileURLToPath(new URL('../wrangler.online.jsonc', import.meta.url));
const STAND_IN = `
const { appendFileSync, existsSync, readFileSync, writeFileSync } = require('node:fs');
const args = process.argv.slice(2), line = args.join(' '), at = __dirname;
const has = (name) => existsSync(at + '/' + name), make = (name) => writeFileSync(at + '/' + name, '');
appendFileSync(at + '/calls', line + '\\n');
if (line === 'whoami --json') process.exitCode = has('signed-out') ? 1 : 0;
else if (line === 'd1 list --json') console.log(JSON.stringify(has('database') ? [{ name: 'coentrify-studio', uuid: 'the-id' }] : []));
else if (line.startsWith('d1 create')) make('database');
else if (line.startsWith('r2 bucket info')) process.exitCode = has('bucket') ? 0 : 1;
else if (line.startsWith('r2 bucket create')) make('bucket');
else if (line.includes('INSERT INTO keys')) { make('key'); console.log('[{"results":[]}]'); }
else if (line.startsWith('d1 execute')) console.log(JSON.stringify([{ results: line.includes("role = 'director'") && has('key') ? [{ name: 'director' }] : [] }]));
`;
let folder;
const setUp = () => spawnSync(process.execPath, [SCRIPT, 'setup'], { encoding: 'utf8', env: { ...process.env, STUDIO_WRANGLER: join(folder, 'wrangler.cjs') } });
const made = () => readFileSync(join(folder, 'calls'), 'utf8').split('\n').filter((line) => /create|INSERT/.test(line)).length;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'studio-setup-'));
  writeFileSync(join(folder, 'wrangler.cjs'), STAND_IN);
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

test('the setup makes what is missing, and a second run makes nothing', { skip: existsSync(ONLINE) && 'this machine has a mailbox online' }, () => {
  try {
    const first = setUp();
    assert.equal(first.status, 0, first.stderr);
    assert.match(first.stdout, /the key of director, director, shown this once:\n[\w-]{43}\n/);
    assert.match(readFileSync(ONLINE, 'utf8'), /"database_id": "the-id"/);
    assert.equal(made(), 3);
    const second = setUp();
    assert.equal(second.status, 0, second.stderr);
    assert.doesNotMatch(second.stdout, /shown this once/);
    assert.equal(made(), 3);
  } finally {
    rmSync(ONLINE, { force: true });
  }
});

test('without a sign-in the setup makes nothing', () => {
  writeFileSync(join(folder, 'signed-out'), '');
  const result = setUp();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /wrangler login/);
  assert.equal(made(), 0);
});

test('a file past the storage cap is refused before it is stored', async () => {
  const kept = [];
  const store = { begun: async () => ({ media: ['1-1.jpg'] }), stored: async () => 95, nameOf: async () => 'Game', storeMedia: async (_, name) => { kept.push(name); } };
  const put = (body) => respondToAgent(new Request('https://studio.example/api/game/media/1-1.jpg', { method: 'PUT', body, headers: { 'x-studio-project': 'Game', 'content-length': String(body.length) } }), { store, storageCap: 100 });
  const full = await put('123456');
  assert.deepEqual([full.status, /full/.test((await full.json()).error), kept], [400, true, []]);
  assert.equal((await put('12345')).status, 200);
  assert.deepEqual(kept, ['1-1.jpg']);
});
