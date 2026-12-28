import { ImageResponse } from "next/og";
import { OG_SIZE, loadOgFonts, renderOgCard } from "../../components/ogCard";
import { TOPICS, topicById, topicPath } from "../../../lib/content/resource-topics";

export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export default async function Image({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const t = topicById(topic);
  return new ImageResponse(
    renderOgCard({ tag: "resources", title: t?.title ?? "Resources", description: t?.description ?? "", path: topicPath(topic), panel: null }),
    { ...OG_SIZE, fonts: await loadOgFonts() },
  );
}
