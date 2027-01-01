// Build the /templates data: <VAWE_DIR>/templates/<id>/template.json (free, from the engine checkout) plus site/lib/templates-pro.json (Pro,
// metadata only) become site/lib/templates.json. The free preview.mp4, poster.webp and page.html are
// copied to site/public/templates/<id>.{mp4,webp,page.html}, and the template folder becomes <id>.zip.
// site/lib/templates-order.json sets the gallery order and lists the templates that are left out.
//
//   VAWE_DIR=<checkout> node scripts/site/templates.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clipHash } from '../../vendor/vawe/harness/lib/clip-hash.mjs';
import { slotListProblem } from '../../vendor/vawe/harness/lib/template-slots.mjs';
import { templateImportProblems } from '../../vendor/vawe/harness/lib/template-imports.mjs';
import { firstCommitDate, lastCommitDate } from './last-commit.mjs';
import { vaweDirIfPresent } from './vawe-dir.mjs';
import { zip } from './zip.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CATEGORIES = [
  { id: 'titles', label: 'Titles' },
  { id: 'logos', label: 'Logos' },
  { id: 'product', label: 'Product' },
  { id: 'launch', label: 'Launch' },
  { id: 'explainer', label: 'Explainer' },
  { id: 'social-proof', label: 'Social proof' },
  { id: 'devices', label: 'Devices' },
  { id: 'art', label: 'Art' },
];
const TIERS = ['free', 'pro'];
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SUMMARY_MAX = 120;

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

function check(card, origin) {
  const fail = (why) => { throw new Error(`${origin}: ${why}`); };
  if (!ID.test(card.id ?? '')) fail('id must be lowercase words joined by dashes');
  for (const key of ['title', 'summary', 'structure', 'aspect']) if (typeof card[key] !== 'string' || !card[key]) fail(`${key} is required`);
  if (card.summary.length >= SUMMARY_MAX) fail(`summary must be under ${SUMMARY_MAX} characters`);
  if (!CATEGORIES.some((c) => c.id === card.category)) fail(`category must be one of ${CATEGORIES.map((c) => c.id).join(', ')}`);
  if (!TIERS.includes(card.tier)) fail('tier must be free or pro');
  if (!(card.length > 0)) fail('length must be a number of seconds');
  if (!Array.isArray(card.inputs)) fail('inputs must be a list');
  for (const input of card.inputs) for (const key of ['key', 'label', 'default', 'where']) if (typeof input[key] !== 'string') fail(`every input needs ${key}`);
  if (card.tags !== undefined && !Array.isArray(card.tags)) fail('tags must be a list');
  const slotProblem = slotListProblem(card.slots);
  if (slotProblem) fail(slotProblem);
}

const pick = (card) => ({
  id: card.id,
  title: card.title,
  summary: card.summary,
  category: card.category,
  tier: card.tier,
  length: card.length,
  aspect: card.aspect,
  structure: card.structure,
  inputs: card.inputs,
  slots: (card.slots ?? []).map(({ key, label, kind, size, file, where, span }) => ({ key, label, kind, size, file, where, ...(span ? { span } : {}) })),
  tags: card.tags ?? [],
});

// The first sentence of the brief's "## Style" section, cut before the list of details. No section, no style.
export function styleOf(brief) {
  const section = /^## Style\n+([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(brief)?.[1] ?? '';
  const first = section.split(/\n\s*\n|\n- /)[0].replace(/^- /, '').replace(/\s+/g, ' ').replace(/ ?`[^`]*`/g, '');
  return first.split(/: |\. |\.$/)[0].trim() || null;
}

// The files a person needs to start from the template by hand: everything but the rendered preview.
function zipTemplate(folder, id) {
  const names = fs.readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(folder, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
    .filter((name) => !['preview.mp4', 'poster.webp'].includes(name) && !name.split('/').some((part) => part.startsWith('.')))
    .sort();
  return zip(names.map((name) => ({ name: `${id}/${name}`, data: fs.readFileSync(path.join(folder, name)) })));
}

function writeIfChanged(file, data) {
  if (fs.existsSync(file) && fs.readFileSync(file).equals(data)) return;
  fs.writeFileSync(file, data);
}

// A date already in templates.json stays: `published` for good, `modified` until the preview or the zip changes.
function datesOf(folder, card, before) {
  const same = before?.hash === card.hash && before?.zip?.hash === card.zip.hash;
  const published = before?.published ?? firstCommitDate(path.join(folder, 'preview.mp4'));
  const modified = (same && before.modified) || lastCommitDate(folder);
  return { ...(published ? { published } : {}), ...(modified ? { modified } : {}) };
}

// Listed ids first, in the list's order; the rest keep their order (free by name, then Pro).
function inOrder(cards, order) {
  const rank = (c) => (order.includes(c.id) ? order.indexOf(c.id) : order.length);
  return [...cards].sort((a, b) => rank(a) - rank(b));
}

function copyIfChanged(from, to) {
  if (fs.existsSync(to) && fs.readFileSync(to).equals(fs.readFileSync(from))) return;
  fs.copyFileSync(from, to);
}

export function buildTemplates({ root, vaweDir = root }) {
  const srcDir = path.join(vaweDir, 'templates');
  const proFile = path.join(root, 'site', 'lib', 'templates-pro.json');
  const outDir = path.join(root, 'site', 'public', 'templates');
  const dataFile = path.join(root, 'site', 'lib', 'templates.json');
  const orderFile = path.join(root, 'site', 'lib', 'templates-order.json');
  const { order = [], hidden = {} } = fs.existsSync(orderFile) ? readJson(orderFile) : {};
  const free = fs.existsSync(srcDir)
    ? fs.readdirSync(srcDir, { withFileTypes: true }).filter((d) => d.isDirectory() && !(d.name in hidden) && fs.existsSync(path.join(srcDir, d.name, 'template.json'))).map((d) => d.name).sort()
    : [];
  const pro = fs.existsSync(proFile) ? readJson(proFile) : [];

  const before = new Map((fs.existsSync(dataFile) ? readJson(dataFile).templates : []).map((t) => [t.id, t]));

  const cards = [];
  fs.mkdirSync(outDir, { recursive: true });
  for (const dir of free) {
    const folder = path.join(srcDir, dir);
    const card = readJson(path.join(folder, 'template.json'));
    check(card, `templates/${dir}/template.json`);
    if (card.id !== dir) throw new Error(`templates/${dir}/template.json: id ${card.id} must equal the folder name`);
    if (card.tier !== 'free') throw new Error(`templates/${dir}/template.json: a template in this repo must be free`);
    for (const f of ['page.html', 'preview.mp4', 'poster.webp']) if (!fs.existsSync(path.join(folder, f))) throw new Error(`templates/${dir}: ${f} is missing`);
    for (const slot of card.slots ?? []) if (!fs.existsSync(path.join(folder, slot.file))) throw new Error(`templates/${dir}: slot ${slot.key} has no placeholder file at ${slot.file}`);
    const outside = templateImportProblems(folder);
    if (outside.length) throw new Error(`templates/${dir}: ${outside[0]}`);
    copyIfChanged(path.join(folder, 'preview.mp4'), path.join(outDir, `${card.id}.mp4`));
    copyIfChanged(path.join(folder, 'poster.webp'), path.join(outDir, `${card.id}.webp`));
    copyIfChanged(path.join(folder, 'page.html'), path.join(outDir, `${card.id}.page.html`));
    const archive = zipTemplate(folder, card.id);
    writeIfChanged(path.join(outDir, `${card.id}.zip`), archive);
    const briefFile = path.join(folder, 'brief.md');
    const style = fs.existsSync(briefFile) ? styleOf(fs.readFileSync(briefFile, 'utf8')) : null;
    const built = {
      ...pick(card),
      ...(style ? { style } : {}),
      hash: clipHash(path.join(folder, 'preview.mp4')),
      hasSource: true,
      previewBytes: fs.statSync(path.join(folder, 'preview.mp4')).size,
      zip: { bytes: archive.length, hash: createHash('sha256').update(archive).digest('hex').slice(0, 8) },
    };
    cards.push({ ...built, ...datesOf(folder, built, before.get(card.id)) });
  }
  for (const card of pro) {
    check(card, `site/lib/templates-pro.json (${card.id})`);
    if (card.tier !== 'pro') throw new Error(`site/lib/templates-pro.json (${card.id}): tier must be pro`);
    const mp4 = path.join(outDir, `${card.id}.mp4`);
    if (!fs.existsSync(mp4) || !fs.existsSync(path.join(outDir, `${card.id}.webp`))) throw new Error(`site/lib/templates-pro.json (${card.id}): put the public preview in site/public/templates/${card.id}.mp4 and .webp`);
    cards.push({ ...pick(card), hash: clipHash(mp4), hasSource: false });
  }
  const ids = cards.map((c) => c.id);
  const dupe = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dupe) throw new Error(`id ${dupe} is used by a free and a Pro template, or twice`);

  const keep = new Set(cards.flatMap((c) => [`${c.id}.mp4`, `${c.id}.webp`, `${c.id}.page.html`, `${c.id}.zip`]));
  for (const file of fs.readdirSync(outDir)) if (!keep.has(file) && !file.startsWith('.')) fs.rmSync(path.join(outDir, file));

  const sorted = inOrder(cards, order);
  fs.writeFileSync(dataFile, `${JSON.stringify({ categories: CATEGORIES, templates: sorted }, null, 1)}\n`);
  return sorted;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(here, '../..');
  const vaweDir = vaweDirIfPresent(root);
  if (!vaweDir || !fs.existsSync(path.join(vaweDir, 'templates'))) {
    console.log('~ no vawe checkout with templates/ (VAWE_DIR or ../vawe); using the committed site/lib/templates.json');
    process.exit(0);
  }
  const cards = buildTemplates({ root, vaweDir });
  console.log(`✓ ${cards.length} templates from ${vaweDir}/templates -> site/lib/templates.json, site/public/templates`);
}
