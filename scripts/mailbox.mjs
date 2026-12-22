// Runs the mailbox in Cloudflare's emulator, puts it online, and gives and takes back its keys.
//
// usage: node scripts/mailbox.mjs start [--port <port>] [--state <folder>]
//        node scripts/mailbox.mjs setup
//        node scripts/mailbox.mjs key add <name> --role <director|agent> [--local] [--state <folder>]
//        node scripts/mailbox.mjs key remove <name> [--local] [--state <folder>]
//        node scripts/mailbox.mjs key list [--local] [--state <folder>]
//
// "start" and every call with --local stay on this machine. The others work on the Cloudflare account that is signed in
// with "wrangler login", so they are the director's to run. "setup" makes only what is missing, so it runs again safely.
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { Exit } from '../src/exit.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const WRANGLER = process.env.STUDIO_WRANGLER ?? fileURLToPath(new URL('../node_modules/wrangler/bin/wrangler.js', import.meta.url));
const NAME = 'coentrify-studio';
const HERE = 'wrangler.jsonc';
const ONLINE = 'wrangler.online.jsonc';
const PORT = '47520';
const KEY_NAME = /^[a-z0-9][a-z0-9-]{0,49}$/;
const ROLES = ['director', 'agent'];
const USAGE = 'usage: mailbox start | setup | key add <name> --role <director|agent> | key remove <name> | key list';

function refuse(message) {
  console.error(`mailbox: ${message}`);
  throw new Exit(1);
}

function wrangler(args, { isQuiet = false, mayFail = false } = {}) {
  const result = spawnSync(process.execPath, [WRANGLER, ...args], { cwd: ROOT, encoding: 'utf8', stdio: ['inherit', isQuiet ? 'pipe' : 'inherit', isQuiet ? 'pipe' : 'inherit'], env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } });
  if (result.status !== 0 && !mayFail) {
    refuse(`wrangler ${args.slice(0, 3).join(' ')} failed${isQuiet ? `\n${result.stdout}${result.stderr}` : ''}`);
  }
  return result;
}

const placeOf = ({ local, state }) => (local ? ['--config', HERE, '--local', ...(state ? ['--persist-to', state] : [])] : ['--config', ONLINE, '--remote']);

function query(place, sql) {
  const { stdout } = wrangler(['d1', 'execute', NAME, ...place, '--yes', '--json', '--command', sql], { isQuiet: true });
  return JSON.parse(stdout.slice(stdout.indexOf('['))).at(-1).results;
}

const migrate = (place) => wrangler(['d1', 'migrations', 'apply', NAME, ...place], { isQuiet: true });

// The key is shown this once. The database keeps its hash alone.
function addKey(place, name, role) {
  if (!KEY_NAME.test(name ?? '') || !ROLES.includes(role)) {
    refuse(`a key has a name of small letters, digits and dashes, and a role: ${ROLES.join(' or ')}`);
  }
  if (query(place, `SELECT name FROM keys WHERE name = '${name}'`).length > 0) {
    refuse(`there is a key named ${name}. Take it back first, or give the new one another name`);
  }
  const key = randomBytes(32).toString('base64url');
  const hash = createHash('sha256').update(key).digest('hex');
  query(place, `INSERT INTO keys (name, role, hash) VALUES ('${name}', '${role}', '${hash}')`);
  console.log(`mailbox: the key of ${name}, ${role}, shown this once:\n${key}`);
}

function removeKey(place, name) {
  if (!KEY_NAME.test(name ?? '') || query(place, `DELETE FROM keys WHERE name = '${name}' RETURNING name`).length === 0) {
    refuse(`there is no key named ${name}`);
  }
  console.log(`mailbox: the key of ${name} opens nothing now`);
}

function listKeys(place) {
  const keys = query(place, 'SELECT name, role FROM keys ORDER BY name');
  console.log(keys.length ? keys.map(({ name, role }) => `- ${name}, ${role}`).join('\n') : 'mailbox: no keys');
}

function start({ port = PORT, state }) {
  const place = placeOf({ local: true, state });
  migrate(place);
  wrangler(['dev', ...place, '--port', port, '--ip', '127.0.0.1', '--show-interactive-dev-session=false'], { mayFail: true });
}

function databaseId() {
  const { stdout } = wrangler(['d1', 'list', '--json'], { isQuiet: true });
  return JSON.parse(stdout.slice(stdout.indexOf('['))).find(({ name }) => name === NAME)?.uuid;
}

function setUp() {
  if (wrangler(['whoami', '--json'], { isQuiet: true, mayFail: true }).status !== 0) {
    refuse('sign in to Cloudflare first, with: npx wrangler login');
  }
  if (databaseId() === undefined) {
    wrangler(['d1', 'create', NAME], { isQuiet: true });
  }
  if (wrangler(['r2', 'bucket', 'info', NAME], { isQuiet: true, mayFail: true }).status !== 0) {
    wrangler(['r2', 'bucket', 'create', NAME], { isQuiet: true });
  }
  writeFileSync(`${ROOT}${ONLINE}`, readFileSync(`${ROOT}${HERE}`, 'utf8').replace('"database_id": "local"', `"database_id": "${databaseId()}"`));
  const place = placeOf({});
  migrate(place);
  wrangler(['deploy', '--config', ONLINE]);
  if (query(place, "SELECT name FROM keys WHERE role = 'director'").length === 0) {
    addKey(place, 'director', 'director');
  }
  console.log('mailbox: online at the address above. Open it and sign in with the key of the director');
}

function main() {
  const { values, positionals: [command, action, name, ...rest] } = parseArgs({
    allowPositionals: true,
    options: { port: { type: 'string' }, state: { type: 'string' }, role: { type: 'string' }, local: { type: 'boolean' } },
  });
  if (command === 'start' && action === undefined) {
    start(values);
  } else if (command === 'setup' && action === undefined) {
    setUp();
  } else if (command === 'key' && action === 'add' && rest.length === 0) {
    addKey(placeOf(values), name, values.role);
  } else if (command === 'key' && action === 'remove' && rest.length === 0) {
    removeKey(placeOf(values), name);
  } else if (command === 'key' && action === 'list' && name === undefined) {
    listKeys(placeOf(values));
  } else {
    refuse(USAGE);
  }
}

main();
