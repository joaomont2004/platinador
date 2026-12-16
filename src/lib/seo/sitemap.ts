import "server-only";
import { appUrl } from "@/env";
import { hasLocale, locales, type Locale } from "@/i18n/config";
import {
  achievementSlugs,
  hasAchievementPage,
} from "@/lib/games/achievement-pages";
import { lists } from "@/content/lists";
import { getAchievementPageRows, getPublishedGames } from "@/lib/games/queries";

const hreflang = (l: string) => (l === "pt" ? "pt-BR" : l);

export type SitemapEntry = {
  url: string;
  lastModified?: Date;
  alternates: Record<string, string>;
};

/**
 * Entradas do sitemap de um idioma: home, páginas fixas, guias publicados
 * e páginas de conquista (só nos idiomas em que elas existem).
 */
export async function sitemapEntries(id: string): Promise<SitemapEntry[]> {
  const lang: Locale = hasLocale(id) ? id : "pt";
  const base = appUrl();
  const entry = (
    path: string,
    lastModified?: Date,
    langs: readonly Locale[] = locales,
  ) => ({
    url: `${base}/${lang}${path}`,
    lastModified,
    alternates: Object.fromEntries(
      langs.map((x) => [hreflang(x), `${base}/${x}${path}`]),
    ),
  });

  const [games, achRows] = await Promise.all([
    getPublishedGames(),
    getAchievementPageRows(),
  ]);

  const byGame = new Map<number, typeof achRows>();
  for (const r of achRows) {
    byGame.set(r.appId, [...(byGame.get(r.appId) ?? []), r]);
  }
  const achievementEntries = [...byGame.values()].flatMap((rows) => {
    const slugs = achievementSlugs(rows);
    return rows.flatMap((r) => {
      const langs = locales.filter((l) =>
        hasAchievementPage(r, l, r.itemCount),
      );
      if (!langs.includes(lang)) return [];
      return [
        entry(
          `/jogo/${r.gameSlug}/conquista/${slugs.get(r.id)}`,
          r.updatedAt,
          langs,
        ),
      ];
    });
  });

  return [
    entry(""),
    entry("/jogos"),
    entry("/ofertas"),
    entry("/listas"),
    ...lists.map((l) => entry(`/listas/${l.slug}`)),
    ...["/sobre", "/contato", "/privacidade", "/termos"].map((p) => entry(p)),
    ...games.map((g) => entry(`/jogo/${g.slug}`, g.updatedAt)),
    ...achievementEntries,
  ];
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** XML do sitemap com hreflang (xhtml:link), como o Google pede. */
export function sitemapXml(entries: SitemapEntry[]): string {
  const urls = entries.map((e) => {
    const links = Object.entries(e.alternates)
      .map(
        ([l, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${l}" href="${esc(href)}"/>`,
      )
      .join("\n");
    const mod = e.lastModified
      ? `\n    <lastmod>${e.lastModified.toISOString()}</lastmod>`
      : "";
    return `  <url>\n    <loc>${esc(e.url)}</loc>${mod}\n${links}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

export function xmlResponse(body: string) {
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
