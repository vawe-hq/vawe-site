import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import { Footer } from "../../components/Footer";
import { pageMetadata } from "../../components/seo";
import { PageTop } from "../../components/Xp";
import { jsonLdScript, breadcrumbSchema } from "../../../lib/schema";
import { linkListSchema } from "../../../lib/schema-content";
import { CHECKED, GUIDE_LABELS, TOPICS, linkGroups, ownLinks, topicById, topicPath, type Guide } from "../../../lib/content/resource-topics";
import { domainOf } from "../../../lib/resource-links";
import { RESOURCES } from "../../../lib/content/resources";
import { LinkRow } from "../LinkRow";
import "../../components/study.css";
import "../../components/intent.css";
import "../resources.css";

type Props = { params: Promise<{ topic: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: Props) {
  const t = topicById((await params).topic);
  return t ? pageMetadata({ title: `${t.seoTitle} | vawe`, description: t.description, path: topicPath(t.id) }) : {};
}

function GuideCard({ g }: { g: Guide }) {
  return (
    <section className="rs-group rs-guide">
      <div>
        <h2>{g.title}</h2>
        <p>{g.what}</p>
        <p>
          <a href={g.url}>Open {domainOf(g.url)}</a>
        </p>
      </div>
      <div>
        <h3>{GUIDE_LABELS.use}</h3>
        <ul>{g.use.map((u) => <li key={u}>{u}</li>)}</ul>
        <h3>{GUIDE_LABELS.licence}</h3>
        <p>
          {g.licence} <a href={g.source}>{GUIDE_LABELS.source}</a>
        </p>
      </div>
    </section>
  );
}

export default async function ResourceTopic({ params }: Props) {
  const t = topicById((await params).topic);
  if (!t) notFound();
  const crumbs = [
    { name: "vawe", url: "/" },
    { name: RESOURCES.crumb.current, url: RESOURCES.path },
    { name: t.title, url: topicPath(t.id) },
  ];
  return (
    <div className="shell">
      <Header active="resources" />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema(crumbs))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(linkListSchema(t.title, [...(t.guides ?? []), ...t.links]))} />
      <div className="wrap">
        <main id="content" className="ipage xp" tabIndex={-1}>
          <section className="phead">
            <PageTop parent={{ href: RESOURCES.path, label: RESOURCES.crumb.current }} current={t.title} />
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
            <p className="rs-meta rs-checked">Links checked {CHECKED}</p>
          </section>

          {t.guides?.map((g) => <GuideCard key={g.url} g={g} />)}

          {linkGroups(t).map((g) => (
            <section className="rs-group" key={g.title}>
              <h2>{g.title}</h2>
              <ul className="rs-list">{g.links.map((l) => <LinkRow key={l.url} l={l} />)}</ul>
            </section>
          ))}

          <nav className="rs-group" aria-label="Related">
            <h2>On vawe.dev</h2>
            <ul className="rs-chips">
              {ownLinks(t.id).map((l) => (
                <li key={l.href}>
                  <a href={l.href}>{l.title}</a>
                </li>
              ))}
            </ul>
            <h2>Other topics</h2>
            <ul className="rs-chips">
              {TOPICS.filter((o) => o.id !== t.id).map((o) => (
                <li key={o.id}>
                  <a href={topicPath(o.id)}>{o.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </main>
      </div>
      <Footer active={RESOURCES.path} />
    </div>
  );
}
