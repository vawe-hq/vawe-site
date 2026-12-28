import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { GithubMark, Icon } from "../components/Icon";
import { pageMetadata } from "../components/seo";
import { SITE_URL } from "../../lib/site";
import { linkListSchema } from "../../lib/schema-content";
import { CHECKED, TOPICS, topicPath } from "../../lib/content/resource-topics";
import { PageTop, Toc } from "../components/Xp";
import { jsonLdScript, breadcrumbSchema } from "../../lib/schema";
import { RESOURCES, resourceGroups, type Item } from "../../lib/content/resources";
import { llmsFull, llmsText } from "../../lib/llms";
import { renderMarkdown } from "../../lib/md/registry";
import "../components/study.css";
import "../components/intent.css";
import "./resources.css";

export const revalidate = 3600;

export const metadata = pageMetadata({ ...RESOURCES.meta, path: RESOURCES.path });

function RowIcon({ name }: { name: Item["icon"] }) {
  return <span className="rs-ico">{name === "github" ? <GithubMark size={16} /> : <Icon name={name} size={16} />}</span>;
}

function Row({ i }: { i: Item }) {
  return (
    <a className="rs-row" href={i.href}>
      <RowIcon name={i.icon} />
      <span className="rs-body">
        <span className={i.code ? "rs-title is-code" : "rs-title"}>{i.title}</span>
        <span className="rs-line">{i.line}</span>
      </span>
      {i.meta ? <span className="rs-meta">{i.meta}</span> : null}
      <span className="arw" aria-hidden="true">
        <Icon name={i.external ? "external" : "arrow"} size={16} />
      </span>
    </a>
  );
}

function TileArt({ id }: { id: string }) {
  return <img src={`/resources/tiles/${id}.webp`} alt="" width={960} height={600} loading="lazy" decoding="async" />;
}

function ToolCard({ i }: { i: Item }) {
  return (
    <a className="rs-card" href={i.href}>
      <span className="rs-art">
        <TileArt id={i.tile!} />
      </span>
      <span className="rs-card-body">
        <RowIcon name={i.icon} />
        <span className="rs-body">
          <span className="rs-title">{i.title}</span>
          <span className="rs-line">{i.line}</span>
        </span>
        <span className="rs-meta">{i.meta}</span>
        <span className="arw" aria-hidden="true">
          <Icon name="arrow" size={16} />
        </span>
      </span>
    </a>
  );
}

const bytes = (text: string) => Buffer.byteLength(text);

export default async function Resources() {
  const GROUPS = resourceGroups({
    llms: bytes(await llmsText()),
    llmsFull: bytes(await llmsFull()),
    agents: bytes(renderMarkdown("/ai-agents")?.text ?? ""),
  });
  const LINKS = TOPICS.reduce((n, t) => n + t.links.length, 0);
  const topicLinks = TOPICS.map((t) => ({ title: t.title, url: `${SITE_URL}${topicPath(t.id)}` }));
  return (
    <div className="shell">
      <Header active="resources" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema([{ name: "vawe", url: "/" }, { name: RESOURCES.crumb.current, url: RESOURCES.path }]))}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(linkListSchema(RESOURCES.h1, topicLinks))} />
      <div className="wrap">
        <main id="content" className="ipage xp" tabIndex={-1}>
          <section className="phead">
            <PageTop current={RESOURCES.crumb.current} />
            <h1>{RESOURCES.h1}</h1>
            <p>{RESOURCES.lede(TOPICS.length, LINKS, CHECKED)}</p>
            <Toc items={[{ href: "#topics", label: RESOURCES.topicsTitle }, { href: "#vawe", label: RESOURCES.ownTitle }]} label={RESOURCES.tocLabel} />
          </section>

          <section className="rs-group" id="topics">
            <h2>{RESOURCES.topicsTitle}</h2>
            <ul className="rs-list">
              {TOPICS.map((t) => (
                <li key={t.id}>
                  <a className="rs-row rs-topic" href={topicPath(t.id)}>
                    <span className="rs-body">
                      <span className="rs-title">{t.title}</span>
                      <span className="rs-line">{t.description}</span>
                      <span className="rs-source">{t.links.length} links</span>
                    </span>
                    <span className="arw" aria-hidden="true">
                      <Icon name="arrow" size={16} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <h2 className="rs-own" id="vawe">{RESOURCES.ownTitle}</h2>

          {GROUPS.map((g) => (
            <section className={g.tile ? "rs-group has-tile" : "rs-group"} id={g.id} key={g.id}>
              {g.tile ? (
                <div className="rs-aside">
                  <TileArt id={g.tile} />
                </div>
              ) : null}
              <div className="rs-main">
                <h3>{g.title}</h3>
                {g.lead ? <p>{g.lead}</p> : null}
                {g.items[0].tile ? (
                  <ul className="rs-cards">
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <ToolCard i={i} />
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="rs-list">
                    {g.items.map((i) => (
                      <li key={i.href}>
                        <Row i={i} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </main>
      </div>
      <Footer active={RESOURCES.path} />
    </div>
  );
}
