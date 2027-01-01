// Our own films, made with vawe for its repo and docs, and the film each text page shows.
// A film's files are public/films/<id>.mp4 and .webp; its page is films/repo/<id>/page.html in vawe-hq/vawe.
// A page shows one film. No film is on two pages: Google wants one page per video.

export type Film = { id: string; title: string; line: string; length: number; aspect: string; published: string; hash: string };

export const FILMS: Film[] = [
  { id: "release-0-1-0", title: "vawe 0.1.0, the first beta", line: "What is new in vawe 0.1.0, in 13\u00a0seconds.", length: 13, aspect: "16:9", published: "2027-01-01", hash: "e20e8f7e59b4" },
  { id: "how-it-works", title: "How vawe turns a page into a film", line: "vawe asks the page for each second, and draws each answer as a frame.", length: 10, aspect: "16:9", published: "2026-12-31", hash: "4f51cc761c50" },
  { id: "time-is-the-seek", title: "Same second, same picture", line: "Ask the page for the same second twice, and you get the same picture.", length: 8, aspect: "16:9", published: "2026-12-31", hash: "1ef0fe6cf82b" },
  { id: "quickstart", title: "Your first film in three commands", line: "Three commands take you from an empty folder to a first film.", length: 10, aspect: "16:9", published: "2026-12-31", hash: "cb741e428734" },
  { id: "one-page-every-shape", title: "One page, every video shape", line: "One HTML page lays itself out again for each video shape.", length: 6, aspect: "16:9", published: "2026-12-31", hash: "ed8cc4e223f0" },
  { id: "readme-hero", title: "The code is the film", line: "A few lines of HTML become a moving sea.", length: 8, aspect: "16:9", published: "2026-12-31", hash: "04556fecacf9" },
];

export const PAGE_FILMS: Record<string, { film: string } | { template: string }> = {
  "/changelog": { film: "release-0-1-0" },
  "/engine": { film: "how-it-works" },
  "/determinism": { film: "time-is-the-seek" },
  "/how-to": { film: "quickstart" },
  "/programmatic-video-editing": { film: "one-page-every-shape" },
  "/edit-video-with-claude-code": { film: "readme-hero" },
  "/remotion-alternatives": { template: "studio-reel" },
  "/hyperframes-alternatives": { template: "kintsugi-mark" },
  "/creatomate-alternatives": { template: "stat-poster" },
  "/shotstack-alternatives": { template: "flap-board" },
  "/vs/lottie": { template: "colour-sting" },
  "/vs/video-use": { template: "torn-paper-story" },
  "/vs/openedit": { template: "patent-drawing" },
  "/compare/remotion-vs-hyperframes": { template: "swiss-concert" },
};
