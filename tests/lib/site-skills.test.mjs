import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { vaweDirIfPresent } from '../../scripts/site/vawe-dir.mjs';

// Every skill the site names must be a folder in the skills/ of vawe-hq/vawe.

const ROOT = path.resolve(import.meta.dirname, '../..');
const vawe = vaweDirIfPresent(ROOT);
const FILES = ['site/lib/content/resources.ts', 'site/lib/content/features.ts', 'site/lib/inspiration-shared.ts', 'site/app/ai-agents/page.tsx', 'site/content/agent-guide.md'];
const NAMED = /(?:skills\/|skill\("|<code>|`|[ "])((?:vawe|html-to)-[a-z-]+)(?=["`<,/ ])/g;

test('every skill the site names is in the repo', { skip: vawe ? false : 'no vawe checkout' }, () => {
  const have = fs.readdirSync(path.join(vawe, 'skills'));
  const named = FILES.flatMap((file) => [...fs.readFileSync(path.join(ROOT, file), 'utf8').matchAll(NAMED)].map((m) => ({ file, name: m[1] })));
  const skills = named.filter(({ name }) => !['vawe-dev', 'vawe-hq', 'vawe-engine', 'vawe-site', 'vawe-docs'].includes(name));
  assert.ok(skills.length > 10, `found only ${skills.length}`);
  assert.deepEqual(skills.filter(({ name }) => !have.includes(name)).map(({ file, name }) => `${file}: ${name}`), []);
});
