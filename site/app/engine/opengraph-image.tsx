import { ImageResponse } from "next/og";
import { OG_SIZE, loadOgFonts, renderOgCard } from "../components/ogCard";
import { ENGINE } from "../../lib/content/engine";

export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    renderOgCard({ tag: "native engine", title: ENGINE.h1, description: ENGINE.meta.description, path: ENGINE.path, panel: null }),
    { ...OG_SIZE, fonts: await loadOgFonts() },
  );
}
