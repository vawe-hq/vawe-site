import { Clip } from "./Clip";
import { jsonLdScript } from "../../lib/schema";
import { filmVideoSchema } from "../../lib/schema-content";
import { pageFilm } from "../../lib/page-film";

export function PageFilm({ path }: { path: string }) {
  const f = pageFilm(path);
  if (!f) return null;
  return (
    <figure className="pfilm">
      {f.own ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(filmVideoSchema(f.own))} /> : null}
      <div className="pfilm-stage" style={{ "--frame": f.aspect.replace(":", "/") } as React.CSSProperties}>
        <Clip src={f.mp4} poster={f.poster} label={f.title} controls />
      </div>
      <figcaption>
        <span>{f.line}</span> <a href={f.link.href}>{f.link.label}</a>
      </figcaption>
    </figure>
  );
}
