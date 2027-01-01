import { FILMS, PAGE_FILMS, type Film } from "./films";
import { REPO_URL } from "./site";
import { templateById, templateFiles } from "./templates";

export type PageFilm = { title: string; line: string; aspect: string; mp4: string; poster: string; link: { href: string; label: string }; own?: Film };

export const filmFiles = ({ id, hash }: Film) => ({ mp4: `/films/${id}.mp4?v=${hash}`, poster: `/films/${id}.webp?v=${hash}` });

export function pageFilm(path: string): PageFilm | null {
  const pick = PAGE_FILMS[path];
  if (!pick) return null;
  if ("film" in pick) {
    const own = FILMS.find((f) => f.id === pick.film);
    if (!own) throw new Error(`lib/films.ts: ${path} names the unknown film ${pick.film}`);
    return { ...own, ...filmFiles(own), link: { href: `${REPO_URL}/blob/main/films/repo/${own.id}/page.html`, label: "See the page behind this film" }, own };
  }
  const t = templateById(pick.template);
  if (!t) throw new Error(`lib/films.ts: ${path} names the unknown template ${pick.template}`);
  const { mp4, poster } = templateFiles(t);
  return { title: t.title, line: "A film made with vawe from one HTML page.", aspect: t.aspect, mp4, poster, link: { href: `/templates/${t.id}`, label: `Remix the ${t.title} template` } };
}
