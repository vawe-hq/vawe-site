import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Every `vawe` command the site prints must be one the CLI knows (site/lib/vawe-cli.json, scripts/site/vawe-cli.mjs).

const SITE = path.resolve(import.meta.dirname, '../../site');
const verbs = JSON.parse(fs.readFileSync(path.join(SITE, 'lib/vawe-cli.json'), 'utf8'));

const files = ['app', 'content', 'lib'].flatMap((dir) =>
  fs.readdirSync(path.join(SITE, dir), { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && /\.(tsx?|md|txt)$/.test(e.name))
    .map((e) => path.relative(SITE, path.join(e.parentPath, e.name))),
);

// "bin/vawe verbs" is prose. The command and its arguments, up to where the code span, string or line ends. A trailing backslash continues the line.
const COMMAND = /(?:bin\/vawe|npx vawe|npx @vawe\/cli) +(--help|[a-z][a-z0-9-]*)((?:[^\n`\\"]|\\+\n|(?<=[ =])"[^"\n]*")*)/g;

const commands = files.flatMap((file) => {
  const text = fs.readFileSync(path.join(SITE, file), 'utf8');
  return [...text.matchAll(COMMAND)].map((m) => ({ file, verb: m[1], rest: m[2].split(/ #| {3,}|[.,;] /)[0] }));
});

test('the site prints vawe commands', () => {
  assert.ok(commands.length > 50, `found only ${commands.length}`);
});

test('every vawe verb on the site is one the CLI has', () => {
  const unknown = commands.filter((c) => !['--help', 'verbs'].includes(c.verb) && !(c.verb in verbs));
  assert.deepEqual(unknown.map((c) => `${c.file}: vawe ${c.verb}`), []);
});

test('every flag of those commands is one the verb takes', () => {
  const unknown = commands.flatMap((c) =>
    [...c.rest.matchAll(/(?<= )--([a-z][a-z0-9-]*)/g)]
      .map((m) => m[1])
      .filter((flag) => c.verb in verbs && !['help', 'all', ...verbs[c.verb]].includes(flag))
      .map((flag) => `${c.file}: vawe ${c.verb} --${flag}`),
  );
  assert.deepEqual(unknown, []);
});

// `vawe new` writes no page while facts are missing, so a block that renders straight after it must say how they are given.
test('a command block that starts a film and renders it works as written', () => {
  const blocks = files.flatMap((file) => {
    const text = fs.readFileSync(path.join(SITE, file), 'utf8');
    return [...text.matchAll(/```[a-z]*\n([\s\S]*?)```|(?:const [A-Z]+ = |text: )`([\s\S]*?[^\\])`/g)].map((m) => ({ file, body: m[1] ?? m[2] }));
  });
  const broken = blocks.filter(({ body }) =>
    /vawe new /.test(body) && /vawe dev /.test(body) && !/--(template|defaults|answers)\b|answer/i.test(body),
  );
  assert.deepEqual(broken.map((b) => `${b.file}: ${b.body.split('\n').find((l) => l.includes('vawe new'))}`), []);
});

// npm holds @vawe/cli 2.0.1, which has no --template, and holds no package named vawe. Drop this test when 2.1.0 is on npm.
test('the site installs vawe from GitHub, never from npm', () => {
  const fromNpm = files.filter((file) => /npm (?:install|i) (?:-g )?(?:@vawe\/cli|vawe)\b/.test(fs.readFileSync(path.join(SITE, file), 'utf8')));
  assert.deepEqual(fromNpm, []);
});
