"use client";

import { useEffect, useMemo, useState } from "react";
import { domainOf, type ResourceLink } from "../../lib/resource-links";
import { LinkRow } from "./LinkRow";

type Group = { id: string; title: string; path: string; description: string; links: ResourceLink[] };

const FILTERS = [
  { id: "", label: "All", keep: () => true },
  { id: "video", label: "OK in your video", keep: (l: ResourceLink) => l.inVideo === "yes" },
  { id: "file", label: "OK to share the file", keep: (l: ResourceLink) => l.shareFile === "yes" },
  { id: "free", label: "Free", keep: (l: ResourceLink) => l.cost === "free" },
];

const matches = (group: Group, l: ResourceLink, words: string[]) => {
  const text = `${l.title} ${l.line} ${l.licence ?? ""} ${domainOf(l.url)} ${group.title}`.toLowerCase();
  return words.every((w) => text.includes(w));
};

function remember(query: string, filter: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (filter) params.set("show", filter);
  const search = params.toString();
  window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
}

export function Collection({ groups }: { groups: Group[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("q") ?? "");
    setFilter(FILTERS.find((f) => f.id === params.get("show"))?.id ?? "");
  }, []);

  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const keep = FILTERS.find((f) => f.id === filter)!.keep;
    return groups.map((g) => ({ ...g, links: g.links.filter((l) => keep(l) && matches(g, l, words)) })).filter((g) => g.links.length);
  }, [groups, query, filter]);
  const count = shown.reduce((n, g) => n + g.links.length, 0);

  const search = (value: string) => { setQuery(value); remember(value, filter); };
  const pick = (id: string) => { setFilter(id); remember(query, id); };

  return (
    <>
      <div className="rs-tools" role="search">
        <input type="search" value={query} onChange={(e) => search(e.target.value)} aria-label="Search the collection" placeholder="Search: rain, font, CC0, mocap" autoComplete="off" spellCheck={false} />
        <div className="rs-filters" role="group" aria-label="Filter the links">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => pick(f.id)}>{f.label}</button>
          ))}
        </div>
        <p className="rs-meta" role="status">{count} {count === 1 ? "link" : "links"}</p>
      </div>
      {shown.map((g) => (
        <section className="rs-group" id={g.id} key={g.id}>
          <h2><a href={g.path}>{g.title}</a></h2>
          <p className="rs-about">{g.description}</p>
          <ul className="rs-list">{g.links.map((l) => <LinkRow key={l.url} l={l} />)}</ul>
        </section>
      ))}
      {count ? null : <p className="rs-none">Nothing matches. Try one word, or press All.</p>}
    </>
  );
}
