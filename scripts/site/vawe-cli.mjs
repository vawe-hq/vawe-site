// Write the verbs and flags the vawe CLI knows to site/lib/vawe-cli.json. tests/lib/site-commands.test.mjs
// fails when a command on the site is not in that list.
//
//   VAWE_DIR=<checkout> node scripts/site/vawe-cli.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { vaweDirIfPresent } from './vawe-dir.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const vaweDir = vaweDirIfPresent(root);
if (!vaweDir) {
  console.log('~ no vawe checkout (VAWE_DIR or ../vawe); using the committed site/lib/vawe-cli.json');
  process.exit(0);
}

const { VERBS, SERVED_VERBS } = await import(pathToFileURL(path.join(vaweDir, 'harness/cli/verbs.mjs')).href);
const verbs = Object.fromEntries([...VERBS, ...SERVED_VERBS].map((v) => [v.name, (v.flags ?? []).map((f) => f.name)]).sort());
fs.writeFileSync(path.join(root, 'site/lib/vawe-cli.json'), `${JSON.stringify(verbs, null, 1)}\n`);
console.log(`✓ ${Object.keys(verbs).length} verbs from ${vaweDir} -> site/lib/vawe-cli.json`);
