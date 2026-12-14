import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { appUrl } from "@/env";
import { locales } from "@/i18n/config";
import { getPublishedGames } from "@/lib/games/queries";

const hreflang = (l: string) => (l === "pt" ? "pt-BR" : l);

/** Home + jogos publicados, nas duas línguas, com alternates hreflang. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // gerado na requisição (os dados vêm de cache de 1 h)
  const base = appUrl();
  const entry = (path: string, lastModified?: Date) =>
    locales.map((l) => ({
      url: `${base}/${l}${path}`,
      lastModified,
      alternates: {
        languages: Object.fromEntries(
          locales.map((x) => [hreflang(x), `${base}/${x}${path}`]),
        ),
      },
    }));

  const games = await getPublishedGames();
  return [
    ...entry(""),
    ...entry("/jogos"),
    ...["/sobre", "/contato", "/privacidade", "/termos"].flatMap((p) =>
      entry(p),
    ),
    ...games.flatMap((g) => entry(`/jogo/${g.slug}`, g.updatedAt)),
  ];
}
