// The outbound link topics of /resources. The links are data (lib/resources.json); the pages of ours that help with a topic are chosen here.
import data from "../resources.json";
import { postBySlug } from "../blog";
import type { ResourceLink } from "../resource-links";

export type Guide = { title: string; url: string; what: string; use: string[]; licence: string; source: string };
export type Topic = { id: string; title: string; seoTitle: string; description: string; intro: string; guides?: Guide[]; links: ResourceLink[] };
export type OwnLink = { href: string; title: string };

export const CHECKED: string = data.checked;
export const TOPICS = data.topics as Topic[];
export const topicById = (id: string) => TOPICS.find((t) => t.id === id);
export const GUIDE_LABELS = { use: "How to use it for a film", licence: "What you may use", source: "Read the terms" };

export function linkGroups(t: Topic) {
  const named = [...new Set(t.links.flatMap((l) => l.group ?? []))];
  if (!named.length) return [{ title: `${t.links.length} links`, links: t.links }];
  return named.map((title) => ({ title, links: t.links.filter((l) => l.group === title) }));
}

export const topicPath = (id: string) => `/resources/${id}`;

const page = (href: string, title: string): OwnLink => ({ href, title });
const TEMPLATES = page("/templates", "Video templates");
const COMPONENTS = page("/video-components", "Video components");

const PAGES: Record<string, OwnLink[]> = {
  "cool-websites": [page("/inspiration", "Motion video inspiration"), TEMPLATES, COMPONENTS],
  "easing-and-springs": [page("/easing", "Easing curves"), page("/springs", "Spring presets"), COMPONENTS],
  "web-animation": [COMPONENTS, TEMPLATES, page("/docs", "Docs")],
  "video-from-code": [page("/programmatic-video-editing", "Edit video with code"), page("/remotion-alternatives", "Remotion alternatives"), TEMPLATES],
  "ffmpeg-and-codecs": [page("/how-to", "How-to guides"), page("/determinism", "Determinism"), page("/engine", "Native engine")],
  "sound-and-music": [page("/how-to/add-music-to-video", "Add music to a video"), TEMPLATES],
  fonts: [TEMPLATES, COMPONENTS],
  "colour-and-gradients": [TEMPLATES, page("/features", "Features")],
  "shaders-and-webgl": [page("/engine", "Native engine"), COMPONENTS],
  "3d-assets-and-textures": [TEMPLATES],
  "footage-and-photos": [TEMPLATES, page("/edit-video-with-claude-code", "Edit video with Claude Code")],
  "illustrations-and-icons": [COMPONENTS, TEMPLATES],
  "characters-and-motion-capture": [TEMPLATES, page("/engine", "Native engine")],
  "effects-and-transitions": [COMPONENTS, TEMPLATES],
  "camera-light-and-film-references": [page("/inspiration", "Motion video inspiration"), page("/launch-video", "Launch videos"), TEMPLATES],
  "ai-images-video-and-speech": [page("/agentic-video-editing", "Agentic video editing"), TEMPLATES],
  "video-editors": [page("/how-to", "How-to guides"), page("/programmatic-video-editing", "Edit video with code")],
  "motion-design-principles-and-inspiration": [page("/inspiration", "Motion video inspiration"), page("/launch-video", "Launch videos"), TEMPLATES],
};

const POSTS: Record<string, string[]> = {
  "cool-websites": ["transitions", "real-lens"],
  "easing-and-springs": ["easing", "seekable-css"],
  "web-animation": ["css-animation-to-video", "svg-animation-to-mp4", "canvas-to-video"],
  "video-from-code": ["programmatic-video-javascript", "html-over-json"],
  "ffmpeg-and-codecs": ["render-html-to-mp4", "resumable-finals"],
  "sound-and-music": ["audio-as-written", "beat"],
  fonts: ["kinetic-typography-css"],
  "colour-and-gradients": [],
  "shaders-and-webgl": ["threejs-to-mp4"],
  "3d-assets-and-textures": ["threejs-to-mp4", "real-lens"],
  "characters-and-motion-capture": ["threejs-to-mp4"],
  "effects-and-transitions": ["transitions"],
  "camera-light-and-film-references": ["real-lens"],
  "motion-design-principles-and-inspiration": ["transitions", "motion-blur"],
};

export const ownLinks = (id: string): OwnLink[] => [
  ...(PAGES[id] ?? []),
  ...(POSTS[id] ?? []).flatMap((slug) => {
    const post = postBySlug(slug);
    return post ? [page(`/blog/${slug}`, post.title)] : [];
  }),
];
