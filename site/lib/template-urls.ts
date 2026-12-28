// URLs of one template's files, safe for a client component (lib/templates.ts reads the disk).
// The web copies carry ?v=<hash of preview.mp4>, which next.config.mjs caches for a year.
export const templateFiles = ({ id, hash }: { id: string; hash: string }) => ({
  mp4: `/templates/${id}.mp4?v=${hash}`,
  poster: `/templates/${id}.webp?v=${hash}`,
  source: `/templates/${id}.page.html`,
});

// "9:16" -> a frame whose longer side is 1280, for width and height attributes.
export function frameSize(aspect: string) {
  const [w, h] = aspect.split(":").map(Number);
  const unit = 1280 / Math.max(w, h);
  return { width: Math.round(w * unit), height: Math.round(h * unit) };
}
