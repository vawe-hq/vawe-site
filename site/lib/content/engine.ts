import type { Crumb, Link, Meta, NextBlock, Section } from "./types";

// Every fact here comes from the vawe repo: engine/README.md, engine/ARCHITECTURE.md, engine/SETUP.md and README.md.
export const ENGINE_URL = "https://github.com/vawe-hq/vawe/tree/main/engine";

export const ENGINE = {
  path: "/engine",
  meta: {
    title: "The native engine: render an HTML page to mp4 with no browser",
    description:
      "vawe has its own renderer, written in Rust. It draws an HTML page to an mp4 with no browser, and it refuses a page it cannot draw faithfully.",
  } as Meta,
  crumb: { current: "Native engine" } as Crumb,
  h1: "An mp4 from a page, with no browser.",
  lede: "vawe has one renderer: its own engine, written in Rust. There is no Chrome to install and none to wait for. When a page uses something the engine does not have, it stops and names it.",
  toc: [
    { href: "#what", label: "What it does" },
    { href: "#when", label: "How you get it" },
    { href: "#platforms", label: "Platforms" },
    { href: "#limits", label: "Known limits" },
    { href: "#source", label: "Source and licence" },
  ] as Link[],
  sections: [
    {
      id: "what",
      title: "What it does.",
      blocks: [
        { p: ["It draws one ", { code: "page.html" }, " to one mp4. V8 runs the page script. The engine does style, layout, text and GPU painting itself, and ffmpeg writes the file."] },
        { p: ["It refuses a page that uses a feature it does not have, with exit code 3 and the name of what is missing. It does not draw that page wrong."] },
      ],
      cite: "engine/README.md · engine/ARCHITECTURE.md",
    },
    {
      id: "when",
      title: "It installs itself.",
      blocks: [
        { p: ["The first command that draws a page downloads the engine for your machine once, about 36 MB, and checks it against its published SHA-256. You compile nothing."] },
        { p: [{ code: "vawe dev" }, " and ", { code: "vawe ship" }, " use the same engine, so the draft and the final film show the same picture."] },
      ],
      cite: "README.md",
      code: {
        label: "terminal",
        text: `npx vawe dev films/my-film/page.html
npx vawe ship films/my-film/page.html`,
      },
    },
    {
      id: "platforms",
      title: "macOS and Linux.",
      blocks: [
        { p: ["The engine runs on macOS and Linux, on Arm and x86-64. The Linux build needs glibc. On Windows, use WSL 2 or Docker."] },
        { p: ["To change the engine itself, build it from source: ", { code: "engine/SETUP.md" }, " has the steps."] },
      ],
      cite: "README.md · engine/packaging/platforms.mjs · engine/SETUP.md",
    },
    {
      id: "limits",
      title: "What it does not do yet.",
      blocks: [
        {
          ol: [
            ["AVIF images are not supported."],
            ["Some WebGL calls are refused, among them queries, transform feedback and a video as a texture."],
            ["SETUP.md covers WebGL pages on macOS with Apple silicon."],
            ["A script inside an iframe is refused."],
            ["Equal output on x86-64 Linux has not been tested yet."],
          ],
        },
        { p: ["A page that hits one of these stops with the name of what is missing, so you never get a wrong frame without a message."] },
      ],
      cite: "engine/ARCHITECTURE.md · engine/SETUP.md",
    },
    {
      id: "source",
      title: "Open source.",
      blocks: [
        { p: ["The engine is Apache-2.0. Its source is in the ", { text: "engine folder of the vawe repository", href: ENGINE_URL }, "."] },
      ],
      cite: "engine/LICENSE",
    },
  ] as Section[],
  next: {
    title: "Try it on a finished film.",
    primary: { href: "/templates", label: "Pick a template" },
    secondary: { href: "/docs", label: "Read the docs" },
    related: [
      { href: "/determinism", label: "Why the same page gives the same frames" },
      { href: "/ai-agents", label: "Let an agent write the page" },
      { href: "/changelog", label: "What is new in each release" },
    ],
  } as NextBlock,
};
