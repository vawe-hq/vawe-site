// The outbound link topics of /resources. The links are data (lib/resources.json); the pages of ours that help with a topic are chosen here.
import data from "../resources.json";
import { postBySlug } from "../blog";

export type ResourceLink = { title: string; url: string; line: string; kind: string; cost: string; licence: string | null };
export type Topic = { id: string; title: string; seoTitle: string; description: string; intro: string; links: ResourceLink[] };
export type OwnLink = { href: string; title: string };

export const CHECKED: string = data.checked;
export const TOPICS: Topic[] = data.topics;
export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
export const topicPath = (id: string) => `/resources/${id}`;

export const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

// "unknown" means nobody found a price, so the page says nothing.
export const facts = (l: ResourceLink) => [l.kind, l.cost === "unknown" ? null : l.cost, l.licence].filter(Boolean).join(" · ");

const page = (href: string, title: string): OwnLink => ({ href, title });
const TEMPLATES = page("/templates", "Video templates");
const COMPONENTS = page("/video-components", "Video components");

const PAGES: Record<string, OwnLink[]> = {
  "easing-and-springs": [page("/easing", "Easing curves"), page("/springs", "Spring presets"), COMPONENTS],
  "web-animation": [COMPONENTS, TEMPLATES, page("/docs", "Docs")],
  "video-from-code": [page("/programmatic-video-editing", "Edit video with code"), page("/remotion-alternatives", "Remotion alternatives"), TEMPLATES],
  "ffmpeg-and-codecs": [page("/how-to", "How-to guides"), page("/determinism", "Determinism"), page("/engine", "Native engine")],
  "sound-and-music": [page("/how-to/add-music-to-video", "Add music to a video"), TEMPLATES],
  fonts: [TEMPLATES, COMPONENTS],
  "colour-and-gradients": [TEMPLATES, page("/features", "Features")],
  "shaders-and-webgl": [page("/engine", "Native engine"), COMPONENTS],
  "3d-assets-and-textures": [TEMPLATES],
  "motion-design-principles-and-inspiration": [page("/inspiration", "Motion video inspiration"), page("/launch-video", "Launch videos"), TEMPLATES],
};

const POSTS: Record<string, string[]> = {
  "easing-and-springs": ["easing", "seekable-css"],
  "web-animation": ["css-animation-to-video", "svg-animation-to-mp4", "canvas-to-video"],
  "video-from-code": ["programmatic-video-javascript", "html-over-json"],
  "ffmpeg-and-codecs": ["render-html-to-mp4", "resumable-finals"],
  "sound-and-music": ["audio-as-written", "beat"],
  fonts: ["kinetic-typography-css"],
  "colour-and-gradients": [],
  "shaders-and-webgl": ["threejs-to-mp4"],
  "3d-assets-and-textures": ["threejs-to-mp4", "real-lens"],
  "motion-design-principles-and-inspiration": ["transitions", "motion-blur"],
};

export const ownLinks = (id: string): OwnLink[] => [
  ...(PAGES[id] ?? []),
  ...(POSTS[id] ?? []).flatMap((slug) => {
    const post = postBySlug(slug);
    return post ? [page(`/blog/${slug}`, post.title)] : [];
  }),
];
