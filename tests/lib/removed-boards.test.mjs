import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LEGACY_REDIRECTS, REMOVED_BOARDS } from '../../site/lib/redirects.mjs';

const SITE = path.resolve(import.meta.dirname, '../../site');
const pages = JSON.parse(fs.readFileSync(path.join(SITE, 'lib/site-pages.json'), 'utf8'));

const REMOVED = [
  '/marketplace', '/marketplace/submit', '/marketplace/some-listing', '/creators/some-handle',
  '/jobs', '/jobs/post', '/jobs/some-job', '/hire', '/hire/join', '/marketplace.md', '/jobs.md', '/hire.md',
];

// The first rule that takes the path, for the two source shapes these rules use: exact and /prefix/:path*.
const redirectOf = (url) =>
  LEGACY_REDIRECTS.find(({ source }) => {
    const prefix = source.replace(/\/:path\*$/, '');
    return prefix === source ? url === source : url === prefix || url.startsWith(`${prefix}/`);
  });

const isRemoved = (url) => Object.keys(REMOVED_BOARDS).some((old) => url === old || url.startsWith(`${old}/`) || url === `${old}.md`);

test('every removed address redirects, permanently and in one step', () => {
  for (const url of REMOVED) {
    const rule = redirectOf(url);
    assert.ok(rule?.permanent, `${url} has no permanent redirect`);
    assert.match(rule.destination, /^\/(templates|resources)(\.md)?$/, `${url} goes to ${rule.destination}`);
    assert.equal(redirectOf(rule.destination), undefined, `${url} redirects twice`);
  }
});

test('no removed page is left in the site', () => {
  assert.deepEqual(pages.routes.map((r) => r.path).filter(isRemoved), []);
  for (const old of Object.keys(REMOVED_BOARDS)) assert.ok(!fs.existsSync(path.join(SITE, 'app', old)), `site/app${old} still exists`);
});
