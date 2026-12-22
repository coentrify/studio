// Runs the checks a commit's staged files reach, each an npm script, side by side (Test Design: Run What A Change
// Reaches). The output of a check that fails is printed, and the commit is refused.
//
// usage: node scripts/reached-checks.mjs
import { execFileSync, spawn } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DOCS = 'lint:docs';
const MANIFEST = /^package(-lock)?\.json$/;
const CODE = /\.(mjs|html)$/;
const PAGE = /^(src|example)\/|^tests\/(browser|page\.test|projects\.test)\.mjs$/;
const MAILBOX = /^(src|migrations)\/|^wrangler\.jsonc$|^scripts\/mailbox\.mjs$|^tests\/(project|mailbox\.test|mailbox-setup\.test)\.mjs$/;

export function reached(paths) {
  const touches = (pattern) => paths.some((path) => MANIFEST.test(path) || pattern.test(path));
  return [DOCS, ...(touches(CODE) ? ['lint', 'test:hygiene', 'test:script'] : []), ...(touches(PAGE) ? ['test:page'] : []), ...(touches(MAILBOX) ? ['test:mailbox'] : [])];
}

// Git hands a hook its own GIT_ variables, which would point the throwaway repositories of the tests at this one.
function environment(check) {
  return check === DOCS ? process.env : Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('GIT_')));
}

function run(check) {
  return new Promise((resolve) => {
    const child = spawn('npm', ['run', '--silent', check], { env: environment(check), stdio: ['ignore', 'pipe', 'pipe'] });
    let output = '';
    const hear = (chunk) => { output += chunk; };
    child.stdout.on('data', hear);
    child.stderr.on('data', hear);
    child.on('close', (status) => resolve({ check, output, isPassed: status === 0 }));
  });
}

async function main() {
  const staged = execFileSync('git', ['diff', '--cached', '--name-only', '--no-renames', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
  const results = await Promise.all(reached(staged).map(run));
  const failed = results.filter(({ isPassed }) => !isPassed);
  for (const { check, output } of failed) {
    console.error(`${output}\npre-commit: ${check} failed`);
  }
  if (failed.length > 0) {
    process.exitCode = 1;
  } else {
    console.log(`pre-commit: passed ${results.map(({ check }) => check).join(', ')}`);
  }
}

if (process.argv[1] !== undefined && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])) {
  await main();
}
