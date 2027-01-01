import type { Crumb, Link, Meta, NextBlock, Para } from "./types";

// One entry per vawe release, newest first. The facts come from docs/releases/v<version>.md in vawe-hq/vawe.
// Kinds follow https://keepachangelog.com/en/2.0.0/, plus "Known limits".

const REPO = "https://github.com/vawe-hq/vawe";

export type ChangeKind = "Added" | "Changed" | "Deprecated" | "Removed" | "Fixed" | "Security" | "Known limits";
export type Release = { version: string; date: string; beta: boolean; summary: string; install: string; changes: { kind: ChangeKind; items: Para[] }[] };

export const RELEASES: Release[] = [
  {
    version: "0.1.1",
    date: "2027-01-01",
    beta: true,
    summary: "Longer films and a sound kit. vawe now comes with three launch films you can change, and 389 free sound effects you call by name.",
    install: "npm install github:vawe-hq/vawe#v0.1.1",
    changes: [
      {
        kind: "Added",
        items: [
          [{ strong: "Launch films." }, " Three templates of about 33\u00a0seconds, with photos, footage and 3D: ", { text: "field recorder", href: "/templates/field-recorder" }, ", ", { text: "open museum", href: "/templates/open-museum" }, " and ", { text: "pink desktop", href: "/templates/pink-desktop" }, "."],
          [{ strong: "14 new templates." }, " That makes 38 in all. ", { text: "See the templates", href: "/templates" }, "."],
          [{ strong: "389 free sound effects." }, " Put the name of a sound in the page, and its hit lands on the second you give it. Your own sound files still work."],
          [{ strong: "Two guides for AI agents." }, " One turns a video you like into a template. The other makes a 3D film cut to a song."],
        ],
      },
      {
        kind: "Fixed",
        items: [
          ["3D pages failed with the downloaded engine. They draw now."],
          ["Some very full frames could not be drawn. They draw now."],
          ["A shape cut with clip-path: path() now works."],
        ],
      },
      {
        kind: "Known limits",
        items: [
          ["3D scenes (WebGL, three.js) and the lens effects need a Mac with Apple silicon. On Linux and Intel Macs, vawe stops on such a page and says why. 8 of the 38 templates need it."],
          ["On Windows, use WSL 2 or Docker."],
          ["This version is not on npm. Install it from GitHub."],
        ],
      },
    ],
  },
  {
    version: "0.1.0",
    date: "2027-01-01",
    beta: true,
    summary: "The first release of vawe. You write one HTML page and get an mp4. It is a beta, so commands and page rules can still change between 0.x versions.",
    install: "npm install github:vawe-hq/vawe#v0.1.0",
    changes: [
      {
        kind: "Added",
        items: [
          [{ strong: "Our own engine." }, " vawe draws every frame with its own Rust engine on macOS and Linux, with no browser. ", { text: "How the engine works", href: "/engine" }, "."],
          [{ strong: "24 templates." }, " Each one is a finished film with sound effects that you copy and change. ", { text: "See the templates", href: "/templates" }, "."],
          [{ strong: "139 video components." }, " They include button, field, menu and other interface states, icons, patterns and light. ", { text: "See the interface states", href: "/video-components/group/ui-states" }, "."],
          [{ strong: "Paste into the studio chat." }, " Paste a link, a picture, a clip, code or text, and your agent can use it. ", { text: "What the studio does", href: "/studio" }, "."],
          [{ strong: "Moving gradients." }, " 15 looks for a background that moves."],
        ],
      },
      {
        kind: "Known limits",
        items: [
          ["3D scenes (WebGL, three.js) and the lens effects need a Mac with Apple silicon. On Linux and Intel Macs, vawe stops on such a page and says why. 5 of the 24 templates need it."],
          ["On Windows, use WSL 2 or Docker."],
          ["The first draft downloads the engine once, about 35\u00a0MB."],
          ["This version is not on npm. The npm package is an older, retired 2.0.1, so install from GitHub."],
        ],
      },
    ],
  },
];

export const releaseId = (r: Release) => `v${r.version}`;
export const releaseName = (r: Release) => `${r.version}${r.beta ? " beta" : ""}`;
export const releaseUrl = (r: Release) => `${REPO}/releases/tag/v${r.version}`;

export const CHANGELOG = {
  path: "/changelog",
  feed: "/changelog/rss.xml",
  meta: {
    title: "vawe changelog: what is new in each release",
    description: "Every vawe release, newest first: what was added, what changed, what was fixed and the limits we know about. With a short film of each release.",
  } as Meta,
  crumb: { current: "Changelog" } as Crumb,
  h1: "What is new in vawe.",
  lede: "Every release, newest first: what was added, what changed, and the limits we know about.",
  toc: RELEASES.map((r) => ({ href: `#${releaseId(r)}`, label: releaseName(r) })) as Link[],
  next: {
    title: "Make your first film.",
    primary: { href: "/templates", label: "Pick a template" },
    secondary: { href: "/docs", label: "Read the docs" },
    related: [
      { href: "/problems", label: "The hard problems still open" },
      { href: "/blog", label: "Notes from building vawe" },
    ],
  } as NextBlock,
};
