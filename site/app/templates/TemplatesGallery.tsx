"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Category, TemplateCard } from "../../lib/templates";
import { frameSize, templateFiles } from "../../lib/template-urls";

const readCategory = (known: string[]) => {
  const v = new URLSearchParams(window.location.search).get("category");
  return v && known.includes(v) ? v : "";
};

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// A screen with no hover plays the card that crosses the middle of the window, one at a time.
function useCentredCard(list: React.RefObject<HTMLUListElement | null>, shown: string) {
  const [centred, setCentred] = useState("");
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches || reducedMotion()) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const name = (e.target as HTMLElement).dataset.name ?? "";
          if (e.isIntersecting) setCentred(name);
          else setCentred((now) => (now === name ? "" : now));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const card of list.current?.children ?? []) io.observe(card);
    return () => io.disconnect();
  }, [list, shown]);
  return centred;
}

function Card({ t, first, centred }: { t: TemplateCard; first: boolean; centred: boolean }) {
  const files = templateFiles(t);
  const size = frameSize(t.aspect);
  const [pointed, setPointed] = useState(false);
  const look = () => setPointed(!reducedMotion());
  const leave = () => setPointed(false);
  return (
    <li
      className="mv-card tpl-card panel"
      data-name={t.id}
      data-shape={size.height > size.width ? "tall" : undefined}
      onMouseEnter={look}
      onMouseLeave={leave}
      onFocus={look}
      onBlur={leave}
    >
      <div className="mv-media" style={{ "--frame": `${size.width}/${size.height}` } as React.CSSProperties}>
        <img src={files.poster} alt={`${t.title}: a frame from the template`} {...size} loading={first ? "eager" : "lazy"} decoding="async" />
        {pointed || centred ? (
          <video src={files.mp4} muted loop playsInline autoPlay aria-hidden="true" onPlaying={(e) => e.currentTarget.setAttribute("data-on", "")} />
        ) : null}
        {t.tier === "pro" ? <span className="mv-chip mv-chip-num tpl-tier" data-tier={t.tier}>Pro</span> : null}
        <p className="mv-use">{t.summary}</p>
      </div>
      <div className="mv-cap">
        <h3 className="mv-title">
          <Link href={`/templates/${t.id}`} prefetch={false}>{t.title}</Link>
        </h3>
        <span className="meta tpl-spec">
          {t.length} s<span aria-hidden="true"> · </span>
          <span className="sr-only">, frame </span>
          {t.aspect}
        </span>
        <p className="mv-use-touch">{t.summary}</p>
      </div>
    </li>
  );
}

export function TemplatesGallery({ templates, categories }: { templates: TemplateCard[]; categories: Category[] }) {
  const [category, setCategory] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const centred = useCentredCard(list, category);
  useEffect(() => setCategory(readCategory(categories.map((c) => c.id))), [categories]);

  const pick = (id: string) => {
    setCategory(id);
    window.history.replaceState(null, "", id ? `?category=${id}` : window.location.pathname);
  };
  const used = categories.filter((c) => templates.some((t) => t.category === c.id));
  const shown = category ? templates.filter((t) => t.category === category) : templates;

  if (!templates.length) {
    return (
      <div className="mv-empty">
        <p>No templates yet. The first ones are coming.</p>
      </div>
    );
  }

  return (
    <>
      <div className="mv-bar" role="group" aria-label="Filter by category">
        <nav className="mv-jump tpl-chips">
          <button type="button" aria-pressed={category === ""} onClick={() => pick("")}>
            All<span className="mv-n">{templates.length}</span>
          </button>
          {used.map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => pick(c.id)}>
              {c.label}
              <span className="mv-n">{templates.filter((t) => t.category === c.id).length}</span>
            </button>
          ))}
        </nav>
        <p className="meta mv-count" role="status">
          {shown.length}
          <span className="sr-only"> {shown.length === 1 ? "template" : "templates"}</span>
        </p>
      </div>
      <ul className="mv-grid tpl-grid" ref={list} data-all={category === "" || undefined}>
        {shown.map((t, i) => (
          <Card key={t.id} t={t} first={i < 3} centred={centred === t.id} />
        ))}
      </ul>
    </>
  );
}
