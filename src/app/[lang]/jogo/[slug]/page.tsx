import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { env } from "@/env";
import { hasLocale, locales, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates, localePath } from "@/i18n/urls";
import {
  getGameWithAchievements,
  getPublishedGames,
} from "@/lib/games/queries";
import { JsonLd } from "@/lib/seo/json-ld";

// Com Cache Components é preciso ao menos um param; sem banco (CI) usamos
// um marcador que vira 404. Os demais jogos são gerados na 1ª visita e
// ficam em cache por 1 dia (getGameWithAchievements usa cacheLife("days")).
const PLACEHOLDER = "__placeholder__";

export async function generateStaticParams() {
  try {
    const published = await getPublishedGames();
    if (published.length) {
      return locales.flatMap((lang) =>
        published.map((g) => ({ lang, slug: g.slug })),
      );
    }
  } catch {
    // sem DATABASE_URL no build
  }
  return [{ lang: "pt", slug: PLACEHOLDER }];
}

async function load(lang: string, slug: string) {
  if (!hasLocale(lang) || slug === PLACEHOLDER) return null;
  const data = await getGameWithAchievements(slug);
  return data ? { ...data, lang } : null;
}

const gameName = (
  game: { nameEn: string; namePt: string | null },
  lang: Locale,
) => (lang === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn);

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/jogo/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const data = await load(lang, slug);
  if (!data) return {};
  const { game, lang: locale } = data;
  const dict = getDictionary(locale);
  const name = gameName(game, locale);
  const title = dict.game.guideTitle(name);
  const description = dict.game.guideDescription(name, game.achievementCount);
  return {
    title,
    description,
    alternates: alternates(locale, `/jogo/${game.slug}`),
    robots: game.status === "published" ? undefined : { index: false },
    openGraph: {
      type: "article",
      title,
      description,
      locale: ogLocale[locale],
      url: localePath(locale, `/jogo/${game.slug}`),
      images: game.headerImageUrl
        ? [{ url: game.headerImageUrl, width: 460, height: 215, alt: name }]
        : undefined,
    },
  };
}

export default async function GamePage({
  params,
}: PageProps<"/[lang]/jogo/[slug]">) {
  const { lang, slug } = await params;
  const data = await load(lang, slug);
  if (!data) notFound();
  const { game, achievements, lang: locale } = data;
  const dict = getDictionary(locale);
  const name = gameName(game, locale);
  const base = env().APP_URL;
  const url = `${base}${localePath(locale, `/jogo/${game.slug}`)}`;

  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: dict.game.guideTitle(name),
              description: dict.game.guideDescription(
                name,
                game.achievementCount,
              ),
              inLanguage: locale === "pt" ? "pt-BR" : "en",
              image: game.headerImageUrl ?? undefined,
              dateModified: game.updatedAt.toISOString(),
              mainEntityOfPage: url,
              about: { "@type": "VideoGame", name: game.nameEn },
              publisher: { "@type": "Organization", name: dict.site.name },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: dict.game.home,
                  item: `${base}${localePath(locale)}`,
                },
                { "@type": "ListItem", position: 2, name, item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="breadcrumb" className="text-muted-foreground text-sm">
        <Link href={localePath(locale)} className="hover:underline">
          {dict.game.home}
        </Link>{" "}
        / <span>{name}</span>
      </nav>
      {game.headerImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- capa da CDN da Steam
        <img
          src={game.headerImageUrl}
          alt={name}
          width={460}
          height={215}
          className="mt-4 rounded-lg"
        />
      )}
      <h1 className="mt-4 text-3xl font-bold tracking-tight">
        {dict.game.guideTitle(name)}
      </h1>
      <h2 className="mt-8 text-xl font-semibold">
        {dict.game.achievements} ({achievements.length})
      </h2>
      <ul className="mt-4 divide-y rounded-lg border">
        {achievements.map((a) => {
          const title = locale === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn;
          const desc =
            locale === "pt"
              ? (a.descriptionPt ?? a.descriptionEn)
              : a.descriptionEn;
          return (
            <li key={a.id} className="flex items-center gap-3 p-3">
              {a.iconUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
                <img
                  src={a.iconUrl}
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  className="rounded"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-medium">{title}</p>
                <p className="text-muted-foreground text-sm">
                  {desc ?? dict.game.hidden}
                </p>
              </div>
              {a.globalPercent !== null && (
                <span className="text-muted-foreground shrink-0 text-sm tabular-nums">
                  {a.globalPercent.toFixed(1)}% {dict.game.globalPercent}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </WithSidebarAd>
  );
}
