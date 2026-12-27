import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = resolve(process.cwd());
const distDir = join(root, 'dist');
const commitMsg = process.argv.slice(2).join(' ').trim() || 'Update zolotar.team';

function run(cmd, args, opts = {}) {
  execFileSync(cmd, args, {
    stdio: 'inherit',
    cwd: opts.cwd ?? root,
    env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    shell: process.platform === 'win32' && cmd.endsWith('.cmd'),
  });
}

function hasStagedChanges(cwd = root) {
  try {
    execFileSync('git', ['diff', '--cached', '--quiet'], { cwd });
    return false;
  } catch {
    return true;
  }
}

// 1. Build Astro static site
run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'build']);

// 2. Commit source changes on main (if any)
run('git', ['add', '-A']);
if (hasStagedChanges(root)) {
  run('git', ['commit', '-m', commitMsg]);
}

// 3. Sync dist/ to gh-pages via temporary worktree
const wt = mkdtempSync(join(tmpdir(), 'zolotar-gh-pages-'));
try {
  run('git', ['worktree', 'add', wt, 'gh-pages']);

  for (const entry of readdirSync(wt)) {
    if (entry === '.git') continue;
    rmSync(join(wt, entry), { recursive: true, force: true });
  }

  cpSync(distDir, wt, { recursive: true });
  if (existsSync(join(distDir, '.nojekyll'))) {
    cpSync(join(distDir, '.nojekyll'), join(wt, '.nojekyll'));
  }

  run('git', ['add', '-A'], { cwd: wt });
  if (hasStagedChanges(wt)) {
    run('git', ['commit', '-m', `Deploy: ${commitMsg}`], { cwd: wt });
  }
} finally {
  try {
    run('git', ['worktree', 'remove', '--force', wt]);
  } catch {
    rmSync(wt, { recursive: true, force: true });
  }
}

// 4. Push both branches
run('git', ['push', 'origin', 'main']);
run('git', ['push', 'origin', 'gh-pages']);
