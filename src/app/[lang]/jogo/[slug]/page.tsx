import { TrackOnMount } from "@/components/analytics";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdSlot } from "@/components/ad-slot";
import { publicConfig } from "@/lib/public-config";
import { BuyLinks } from "@/components/game/buy-links";
import { SteamDeal } from "@/components/game/steam-deal";
import { AchievementList } from "@/components/game/achievement-list";
import { Checklist } from "@/components/game/checklist";
import { GameSummary } from "@/components/game/game-summary";
import { Roadmap } from "@/components/game/roadmap";
import { SuggestForm } from "@/components/game/suggest-form";
import { CommunityGuides, SourcesFooter } from "@/components/game/sources";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { appUrl } from "@/env";
import { hasLocale, locales, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates, localePath } from "@/i18n/urls";
import {
  getGameWithAchievements,
  getPublishedGames,
} from "@/lib/games/queries";
import { rarestPercent } from "@/lib/games/stats";
import { similarGames } from "@/lib/games/similar";
import { GameCard } from "@/components/game/game-card";
import { ListLinks } from "@/components/game/list-links";
import { listsForGame } from "@/content/lists";
import { listsText } from "@/i18n/lists";
import { JsonLd } from "@/lib/seo/json-ld";
import { GuideProgress } from "@/components/game/guide-progress";
import {
  achievementListProps,
  checklistProps,
  guideProgressProps,
  roadmapProps,
} from "@/components/game/guide-props";
import { overlayTexts } from "@/i18n/overlay";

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
    },
  };
}

export default async function GamePage({
  params,
}: PageProps<"/[lang]/jogo/[slug]">) {
  const { lang, slug } = await params;
  const data = await load(lang, slug);
  if (!data) notFound();
  const {
    game,
    achievements,
    items,
    communityGuides,
    sources,
    lang: locale,
  } = data;
  const dict = getDictionary(locale);
  const name = gameName(game, locale);
  const base = appUrl();
  const guidePath = localePath(locale, `/jogo/${game.slug}`);
  const url = `${base}${guidePath}`;
  const ctx = {
    data,
    locale,
    dict,
    name,
    guidePath,
    profileHref: localePath(locale, "/perfil"),
  };
  const similar = similarGames(
    game,
    await getPublishedGames().catch(() => []),
    4,
  );

  const inLists = listsForGame(game);

  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <TrackOnMount
        event={{ name: "guide_view", params: { app_id: game.appId } }}
      />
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
              datePublished: game.createdAt.toISOString(),
              dateModified: (
                data.contentUpdatedAt ?? game.updatedAt
              ).toISOString(),
              mainEntityOfPage: url,
              about: {
                "@type": "VideoGame",
                name: game.nameEn,
                gamePlatform: "PC",
                url: `https://store.steampowered.com/app/${game.appId}/`,
              },
              author: {
                "@type": "Organization",
                name: dict.site.name,
                url: `${base}${localePath(locale, "/sobre")}`,
              },
              publisher: {
                "@type": "Organization",
                name: dict.site.name,
                url: base,
              },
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
                {
                  "@type": "ListItem",
                  position: 2,
                  name: dict.game.games,
                  item: `${base}${localePath(locale, "/jogos")}`,
                },
                { "@type": "ListItem", position: 3, name, item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="breadcrumb" className="text-muted-foreground text-sm">
        <Link href={localePath(locale)} className="hover:underline">
          {dict.game.home}
        </Link>{" "}
        /{" "}
        <Link href={localePath(locale, "/jogos")} className="hover:underline">
          {dict.game.games}
        </Link>{" "}
        / <span aria-current="page">{name}</span>
      </nav>
      <GameSummary
        game={game}
        name={name}
        summary={locale === "pt" ? game.summaryPt : game.summaryEn}
        buggedCount={
          achievements.filter((a) => a.tags.includes("bugged")).length
        }
        rarest={rarestPercent(achievements)}
        updatedAt={data.contentUpdatedAt}
        lang={locale}
        dict={dict}
      >
        <GuideProgress {...guideProgressProps(ctx)} />
      </GameSummary>
      <Link
        href={`${guidePath}/overlay`}
        title={overlayTexts[locale].linkTitle}
        className="text-muted-foreground mt-3 inline-block text-xs hover:underline"
      >
        {overlayTexts[locale].link}
      </Link>
      <Suspense fallback={null}>
        <SteamDeal appId={game.appId} lang={locale} />
      </Suspense>
      <BuyLinks name={game.nameEn} dict={dict} />
      <Roadmap {...roadmapProps(ctx)} />
      {items.length > 0 && <Checklist {...checklistProps(ctx)} />}
      {/* Anúncio entre seções só no mobile (no desktop fica a lateral). */}
      <div className="mt-10 flex justify-center lg:hidden">
        <AdSlot
          slot={publicConfig.adSlots.inContent}
          width={300}
          height={250}
          label={dict.site.ad}
        />
      </div>
      <section aria-labelledby="conquistas" className="mt-10">
        <h2 id="conquistas" className="mb-4 text-xl font-semibold">
          {dict.game.achievements} ({achievements.length})
        </h2>
        <AchievementList {...achievementListProps(ctx)} />
      </section>
      {similar.length > 0 && (
        <section aria-labelledby="parecidos" className="mt-10">
          <h2 id="parecidos" className="mb-4 text-xl font-semibold">
            {dict.seo.similarTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {similar.map((g) => (
              <GameCard key={g.appId} game={g} lang={locale} dict={dict} />
            ))}
          </div>
        </section>
      )}
      {inLists.length > 0 && (
        <section aria-labelledby="listas" className="mt-10">
          <h2 id="listas" className="mb-3 text-xl font-semibold">
            {listsText(locale).inLists}
          </h2>
          <ListLinks lists={inLists} lang={locale} />
        </section>
      )}
      <CommunityGuides guides={communityGuides} dict={dict} />
      <SuggestForm
        appId={game.appId}
        lang={locale}
        labels={dict.suggest}
        achievements={achievements.map((a) => ({
          id: a.id,
          name: locale === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn,
        }))}
      />
      <SourcesFooter sources={sources} dict={dict} />
    </WithSidebarAd>
  );
}
