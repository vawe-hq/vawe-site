import { BLOG_URL, allPosts, latestDate } from "../../../lib/blog";
import { rssResponse } from "../../../lib/rss";
import { SITE_URL as SITE } from "../../../lib/site";

export const revalidate = 3600;

// Feed readers resolve nothing against the page, so root-relative links in the body become absolute.
function absolute(html: string) {
  return html.replace(/\b(src|href|poster)="\//g, `$1="${SITE}/`);
}

export function GET() {
  return rssResponse({
    title: "vawe blog",
    url: BLOG_URL,
    description: "Engineering notes from building vawe, where agents write motion graphics as HTML.",
    updated: latestDate(),
    items: allPosts().map((p) => ({ title: p.title, url: `${BLOG_URL}/${p.slug}`, date: p.date, category: p.sectionLabel, description: p.description, html: absolute(p.html) })),
  });
}
