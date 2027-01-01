import { Header } from "../components/Header";
import { jsonLdScript, breadcrumbSchema } from "../../lib/schema";
import { Footer } from "../components/Footer";
import { pageMetadata } from "../components/seo";
import { PageTop, Toc } from "../components/Xp";
import { NextView, RichText } from "../components/RichText";
import { PageFilm } from "../components/PageFilm";
import { CHANGELOG as C, RELEASES, releaseId, releaseName, releaseUrl, type Release } from "../../lib/content/changelog";
import "../components/intent.css";
import "../components/study.css";

const base = pageMetadata({ ...C.meta, path: C.path });
export const metadata = {
  ...base,
  alternates: { ...base.alternates, types: { ...base.alternates?.types, "application/rss+xml": C.feed } },
};

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function ReleaseView({ r }: { r: Release }) {
  return (
    <section className="tfacts" id={releaseId(r)}>
      <h2>{releaseName(r)}</h2>
      <p className="bnote">
        <time dateTime={r.date}>{longDate(r.date)}</time>
      </p>
      <p>{r.summary}</p>
      {r.changes.map((c) => (
        <div key={c.kind}>
          <h3>{c.kind}</h3>
          <ul className="tldr-list">
            {c.items.map((item, i) => (
              <li key={i}><RichText p={item} /></li>
            ))}
          </ul>
        </div>
      ))}
      <div className="codeblock">
        <div className="lbl">install {r.version}</div>
        <pre className="code">{r.install}</pre>
      </div>
      <p className="srcs">
        <a href={releaseUrl(r)} rel="noopener">{r.version} on GitHub</a>
      </p>
    </section>
  );
}

export default function Changelog() {
  return (
    <div className="shell">
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbSchema([{ name: "vawe", url: "/" }, { name: C.crumb.current, url: C.path }]))} />
      <div className="wrap">
        <main id="content" className="ipage xp" tabIndex={-1}>
          <section className="phead">
            <PageTop current={C.crumb.current} />
            <h1>{C.h1}</h1>
            <p>{C.lede}</p>
            <p className="bnote"><a href={C.feed}>RSS feed</a></p>
            <Toc items={C.toc} />
          </section>

          <PageFilm path={C.path} />

          {RELEASES.map((r) => (
            <ReleaseView key={r.version} r={r} />
          ))}

          <NextView n={C.next} />
        </main>
      </div>
      <Footer active={C.path} />
    </div>
  );
}
