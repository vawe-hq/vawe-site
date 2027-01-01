import path from 'node:path';
import { execFileSync } from 'node:child_process';

function commitDates(file, args) {
  try {
    return execFileSync('git', ['log', ...args, '--format=%cI', '--', path.basename(file)], { cwd: path.dirname(file), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean).map((line) => line.slice(0, 10));
  } catch {
    return [];
  }
}

// The date (YYYY-MM-DD) of the last commit that touched the file, in whichever repo holds it, or null.
export const lastCommitDate = (file) => commitDates(file, ['-1'])[0] ?? null;

// The date of the first commit that touched the file, or null.
export const firstCommitDate = (file) => commitDates(file, []).at(-1) ?? null;
