type Mark = "yes" | "no" | "check";
export type ResourceLink = { title: string; url: string; line: string; kind: string; cost: string; licence: string | null; inVideo?: Mark; shareFile?: Mark; group?: string };

export const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

// "unknown" means nobody found a price, so the page says nothing.
export const facts = (l: ResourceLink) => [l.kind, l.cost === "unknown" ? null : l.cost, l.licence].filter(Boolean).join(" · ");

const WORD: Record<Mark, string> = { yes: "yes", no: "no", check: "check the licence" };
export const marks = (l: ResourceLink) => (l.inVideo && l.shareFile ? [`In your video: ${WORD[l.inVideo]}`, `Share the file: ${WORD[l.shareFile]}`] : []);
