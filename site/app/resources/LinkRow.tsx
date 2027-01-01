import { Icon } from "../components/Icon";
import { domainOf, facts, marks, type ResourceLink } from "../../lib/resource-links";

export function LinkRow({ l }: { l: ResourceLink }) {
  return (
    <li>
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
  );
}
