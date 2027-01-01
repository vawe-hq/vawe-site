import { ImageResponse } from "next/og";
import { OG_SIZE, loadOgFonts, renderOgCard } from "../components/ogCard";
import { CHANGELOG } from "../../lib/content/changelog";

export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    renderOgCard({ tag: "changelog", title: CHANGELOG.h1, description: CHANGELOG.meta.description, path: CHANGELOG.path, panel: null }),
    { ...OG_SIZE, fonts: await loadOgFonts() },
  );
}
