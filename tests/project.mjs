// A throwaway project in a git repository, to run Studio in.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../src/studio.mjs', import.meta.url));

export class Project {
  constructor(home, name = 'Lamp game') {
    this.home = home ?? mkdtempSync(join(tmpdir(), 'studio-home-'));
    this.folder = mkdtempSync(join(tmpdir(), 'studio-'));
    this.root = join(this.folder, name);
    mkdirSync(this.root);
    this.git('init', '-q', '-b', 'main');
  }

  git(...args) {
    const result = spawnSync('git', args, { cwd: this.root, encoding: 'utf8' });
    if (result.status !== 0) {
      throw new Error(`git ${args.join(' ')}: ${result.stderr}`);
    }
    return result.stdout;
  }

  write(path, content) {
    writeFileSync(join(this.root, path), content);
    return this;
  }

  // Runs with a list of projects of its own, never this machine's, and with no way online but the one given.
  env(more = {}) {
    return { ...process.env, STUDIO_HOME: this.home, STUDIO_MAILBOX: '', ...more };
  }

  run(...args) {
    return this.runWith({}, ...args);
  }

  runWith(env, ...args) {
    const result = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: this.root, encoding: 'utf8', env: this.env(env) });
    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  }

  remove() {
    rmSync(this.folder, { recursive: true, force: true });
    rmSync(this.home, { recursive: true, force: true });
  }
}
