import { notFound } from "next/navigation";
import { Header } from "../../components/Header";
import { Footer } from "../../components/Footer";
import { Icon } from "../../components/Icon";
import { pageMetadata } from "../../components/seo";
import { PageTop } from "../../components/Xp";
import { jsonLdScript, breadcrumbSchema } from "../../../lib/schema";
import { linkListSchema } from "../../../lib/schema-content";
import { CHECKED, TOPICS, ownLinks, topicById, topicPath } from "../../../lib/content/resource-topics";
import { domainOf, facts, marks } from "../../../lib/resource-links";
import { RESOURCES } from "../../../lib/content/resources";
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
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(linkListSchema(t.title, t.links))} />
      <div className="wrap">
        <main id="content" className="ipage xp" tabIndex={-1}>
          <section className="phead">
            <PageTop parent={{ href: RESOURCES.path, label: RESOURCES.crumb.current }} current={t.title} />
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
            <p className="rs-meta rs-checked">Links checked {CHECKED}</p>
          </section>

          <section className="rs-group">
            <h2>{t.links.length} links</h2>
            <ul className="rs-list">
              {t.links.map((l) => (
                <li key={l.url}>
                  <a className="rs-row rs-out" href={l.url}>
                    <span className="rs-body">
                      <span className="rs-title">{l.title}</span>
                      <span className="rs-line">{l.line}</span>
                      <span className="rs-source">
                        <b>{domainOf(l.url)}</b> · {facts(l)}
                      </span>
                      {l.inVideo ? <span className="rs-marks">{marks(l).map((m) => <span key={m}>{m}</span>)}</span> : null}
                    </span>
                    <span className="arw" aria-hidden="true">
                      <Icon name="external" size={16} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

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
