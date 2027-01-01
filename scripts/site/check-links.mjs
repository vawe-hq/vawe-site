// Fetch every outbound link of site/lib/resources.json and list the ones that do not answer. Run by hand, not in CI.
// A 403 or 429 is often a bot wall: open that one in a browser before you remove it.
//
//   node scripts/site/check-links.mjs
import fs from 'node:fs';

const { topics } = JSON.parse(fs.readFileSync(new URL('../../site/lib/resources.json', import.meta.url), 'utf8'));
const urls = [...new Set(topics.flatMap((t) => [...t.links.map((l) => l.url), ...(t.guides ?? []).flatMap((g) => [g.url, g.source])]))];
const TIMEOUT_MS = 20_000;
const AT_ONCE = 8;

async function status(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { 'user-agent': 'Mozilla/5.0 (link check)' } });
    await res.body?.cancel();
    return res.status;
  } catch (e) {
    return e.cause?.code ?? e.name;
  }
}

const bad = [];
for (let i = 0; i < urls.length; i += AT_ONCE) {
  const batch = urls.slice(i, i + AT_ONCE);
  const answers = await Promise.all(batch.map(status));
  batch.forEach((url, n) => answers[n] !== 200 && bad.push(`${answers[n]}  ${url}`));
}
console.log(bad.length ? bad.join('\n') : 'all links answer');
console.log(`${urls.length - bad.length} of ${urls.length} links answered 200`);
process.exitCode = bad.length ? 1 : 0;
