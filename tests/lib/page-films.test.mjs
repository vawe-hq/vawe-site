import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { FILMS, PAGE_FILMS } from '../../site/lib/films.ts';
import { RELEASES } from '../../site/lib/content/changelog.ts';
import { clipHash } from '../../vendor/vawe/harness/lib/clip-hash.mjs';

const root = path.resolve(import.meta.dirname, '../..');
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

test('each film has its mp4 and poster, and the hash in films.ts is the hash of the mp4', () => {
  for (const f of FILMS) {
    assert.equal(clipHash(path.join(root, 'site/public/films', `${f.id}.mp4`)), f.hash, f.id);
    assert.ok(fs.existsSync(path.join(root, 'site/public/films', `${f.id}.webp`)), `${f.id}.webp`);
  }
  const files = fs.readdirSync(path.join(root, 'site/public/films')).filter((f) => !f.startsWith('.')).sort();
  assert.deepEqual(files, FILMS.flatMap((f) => [`${f.id}.mp4`, `${f.id}.webp`]).sort());
});

test('each page film names a real route and a real film, and no film is on two pages', () => {
  const routes = new Set(readJson('site/lib/site-pages.json').routes.map((r) => r.path));
  const templates = new Set(readJson('site/lib/templates.json').templates.map((t) => t.id));
  const films = new Set(FILMS.map((f) => f.id));
  for (const [page, pick] of Object.entries(PAGE_FILMS)) {
    assert.ok(routes.has(page), `${page} is not in site-pages.json`);
    assert.ok('film' in pick ? films.has(pick.film) : templates.has(pick.template), `${page}: ${JSON.stringify(pick)}`);
  }
  const used = Object.values(PAGE_FILMS).map((p) => p.film ?? p.template);
  assert.deepEqual(used.filter((id, i) => used.indexOf(id) !== i), []);
});

test('each template has the dates its video data needs', () => {
  for (const t of readJson('site/lib/templates.json').templates) {
    assert.match(t.published ?? '', /^\d{4}-\d{2}-\d{2}$/, t.id);
    assert.ok(t.modified >= t.published, `${t.id}: ${t.modified} is before ${t.published}`);
  }
});

test('the changelog is newest first and its first entry is the vendored vawe version', () => {
  assert.equal(RELEASES[0].version, readJson('vendor/vawe/package.json').version);
  const dates = RELEASES.map((r) => r.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(new Set(RELEASES.map((r) => r.version)).size, RELEASES.length);
});
