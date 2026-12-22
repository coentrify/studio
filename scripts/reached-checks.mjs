// Runs the checks a commit's staged files reach, each an npm script, and stops at the first that fails
// (Test Design: Run What A Change Reaches).
//
// usage: node scripts/reached-checks.mjs
import { execFileSync, spawnSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DOCS = 'lint:docs';
const MANIFEST = /^package(-lock)?\.json$/;
const CODE = /\.(mjs|html)$/;
const PAGE = /^(src|example)\/|^tests\/(browser|page\.test|projects\.test)\.mjs$/;

export function reached(paths) {
  const isManifest = paths.some((path) => MANIFEST.test(path));
  const isCode = isManifest || paths.some((path) => CODE.test(path));
  const isPage = isManifest || paths.some((path) => PAGE.test(path));
  return [DOCS, ...(isCode ? ['lint', 'test:hygiene', 'test:script'] : []), ...(isPage ? ['test:page'] : [])];
}

// Git hands a hook its own GIT_ variables, which would point the throwaway repositories of the tests at this one.
function environment(check) {
  return check === DOCS ? process.env : Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
}

function main() {
  const staged = execFileSync('git', ['diff', '--cached', '--name-only', '--no-renames', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const failed = reached(staged).find((check) => spawnSync('npm', ['run', '--silent', check], { stdio: 'inherit', env: environment(check) }).status !== 0);
  if (failed !== undefined) {
    console.error(`pre-commit: ${failed} failed`);
    process.exitCode = 1;
  }
}

if (process.argv[1] !== undefined && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  main();
}
