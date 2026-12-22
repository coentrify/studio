// The checks on the repository itself, and on the scripts its hooks run.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { reached } from '../scripts/reached-checks.mjs';

const ROOT = new URL('../', import.meta.url);
const FIXED_WAIT = /\bwaitForTimeout\(/g;
// The fixed waits each browser suite still has. The list only shrinks (Time In A Browser Case).
const FIXED_WAITS = { 'page.test.mjs': 6 };
const PLAYWRIGHT = /^import .* from 'playwright';$/m;

const read = (path) => readFileSync(new URL(path, ROOT), 'utf8');

test('no browser suite gains a fixed wait, and the list follows one that goes', () => {
  const suites = readdirSync(fileURLToPath(new URL('tests/', ROOT))).filter((name) => PLAYWRIGHT.test(read(`tests/${name}`)));
  const counted = Object.fromEntries(suites.map((name) => [name, read(`tests/${name}`).match(FIXED_WAIT)?.length ?? 0]));
  assert.deepEqual(counted, FIXED_WAITS, 'a case waits on a state the page shows, never on a fixed time (Time In A Browser Case)');
});

test('the entry point imports the index and every Core Rule in it', () => {
  const [, core] = read('standards/overview.md').match(/## Core Rules\n([\s\S]*?)\n## /);
  const rules = [...core.matchAll(/\]\(([^)]+)\)/g)].map(([, path]) => `@standards/${path}`);
  const imports = read('CLAUDE.md').split('\n').filter((line) => line.startsWith('@standards/'));
  assert.ok(rules.length > 0);
  assert.deepEqual(imports, ['@standards/overview.md', ...rules]);
});

test('a commit runs the checks its files reach', () => {
  const code = ['lint:docs', 'lint', 'test:hygiene', 'test:script'];
  assert.deepEqual(reached(['docs/overview.md']), ['lint:docs']);
  assert.deepEqual(reached(['tests/studio.test.mjs']), code);
  assert.deepEqual(reached(['docs/overview.md', 'src/page/index.html']), [...code, 'test:page']);
  assert.deepEqual(reached(['example/media/inn.glb']), ['lint:docs', 'test:page']);
  assert.deepEqual(reached(['package-lock.json']), [...code, 'test:page']);
});
