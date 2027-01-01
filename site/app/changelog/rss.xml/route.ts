import { CHANGELOG, RELEASES, releaseId, releaseName, type Release } from "../../../lib/content/changelog";
import type { Inline } from "../../../lib/content/types";
import { rssResponse, xml } from "../../../lib/rss";
import { absoluteUrl } from "../../../lib/site";

export const dynamic = "force-static";

const href = (url: string) => (url.startsWith("/") ? absoluteUrl(url) : url);

function inlineHtml(s: Inline) {
  if (typeof s === "string") return xml(s);
  if ("text" in s) return `<a href="${xml(href(s.href))}">${xml(s.text)}</a>`;
  if ("code" in s) return `<code>${xml(s.code)}</code>`;
  return `<strong>${xml(s.strong)}</strong>`;
}

const releaseHtml = (r: Release) =>
  [`<p>${xml(r.summary)}</p>`, ...r.changes.map((c) => `<h3>${xml(c.kind)}</h3><ul>${c.items.map((i) => `<li>${i.map(inlineHtml).join("")}</li>`).join("")}</ul>`)].join("");

export function GET() {
  return rssResponse({
    title: "vawe changelog",
    url: absoluteUrl(CHANGELOG.path),
    description: CHANGELOG.meta.description,
    updated: RELEASES[0].date,
    items: RELEASES.map((r) => ({ title: `vawe ${releaseName(r)}`, url: `${absoluteUrl(CHANGELOG.path)}#${releaseId(r)}`, date: r.date, description: r.summary, html: releaseHtml(r) })),
  });
}
