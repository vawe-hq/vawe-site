import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LEGACY_REDIRECTS, REMOVED_TEMPLATES } from '../../site/lib/redirects.mjs';

const SITE = path.resolve(import.meta.dirname, '../../site');
const read = (file) => JSON.parse(fs.readFileSync(path.join(SITE, 'lib', file), 'utf8'));
const rulesFor = (url) => LEGACY_REDIRECTS.filter((r) => r.source === url);

test('every removed film page redirects to the gallery, permanently', () => {
  for (const id of REMOVED_TEMPLATES) {
    for (const [url, to] of [[`/templates/${id}`, '/templates'], [`/templates/${id}.md`, '/templates.md']]) {
      assert.deepEqual(rulesFor(url).map((r) => [r.destination, r.permanent]), [[to, true]], url);
    }
  }
});

test('no film on the site has a redirect, and no removed film is still listed', () => {
  const live = read('templates.json').templates.map((t) => t.id);
  for (const id of live) assert.deepEqual(rulesFor(`/templates/${id}`), [], id);
  assert.deepEqual([...live, ...read('templates-order.json').order].filter((id) => REMOVED_TEMPLATES.includes(id)), []);
});
