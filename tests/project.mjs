// A throwaway project in a git repository, to run Studio in.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../src/studio.mjs', import.meta.url));

export class Project {
  constructor() {
    this.root = mkdtempSync(join(tmpdir(), 'studio-'));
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

  run(...args) {
    const result = spawnSync(process.execPath, [SCRIPT, ...args], { cwd: this.root, encoding: 'utf8' });
    return { status: result.status, output: `${result.stdout}${result.stderr}` };
  }

  remove() {
    rmSync(this.root, { recursive: true, force: true });
  }
}
