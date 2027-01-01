export function xml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
const rfc822 = (iso: string) => new Date(`${iso}T00:00:00Z`).toUTCString();

export type FeedItem = { title: string; url: string; date: string; category?: string; description: string; html: string };
export type Feed = { title: string; url: string; description: string; updated?: string | null; items: FeedItem[] };

const itemXml = (i: FeedItem) => `    <item>
      <title>${xml(i.title)}</title>
      <link>${i.url}</link>
      <guid isPermaLink="true">${i.url}</guid>
      <pubDate>${rfc822(i.date)}</pubDate>
${i.category ? `      <category>${xml(i.category)}</category>\n` : ""}      <description>${xml(i.description)}</description>
      <content:encoded>${cdata(i.html)}</content:encoded>
    </item>`;

export function rssResponse(feed: Feed) {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${xml(feed.title)}</title>
    <link>${feed.url}</link>
    <atom:link href="${feed.url}/rss.xml" rel="self" type="application/rss+xml"/>
    <description>${xml(feed.description)}</description>
    <language>en</language>
${feed.updated ? `    <lastBuildDate>${rfc822(feed.updated)}</lastBuildDate>\n` : ""}${feed.items.map(itemXml).join("\n")}
  </channel>
</rss>
`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
