import { TrackOnMount } from "@/components/analytics";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { publicConfig } from "@/lib/public-config";
import { BuyLinks } from "@/components/game/buy-links";
import { AchievementList } from "@/components/game/achievement-list";
import { Checklist } from "@/components/game/checklist";
import { GameSummary } from "@/components/game/game-summary";
import { Roadmap } from "@/components/game/roadmap";
import { SuggestForm } from "@/components/game/suggest-form";
import { CommunityGuides, SourcesFooter } from "@/components/game/sources";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { Markdown } from "@/components/markdown";
import { appUrl } from "@/env";
import { hasLocale, locales, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternates, localePath } from "@/i18n/urls";
import {
  getGameWithAchievements,
  getPublishedGames,
} from "@/lib/games/queries";
import { rarestPercent } from "@/lib/games/stats";
import {
  achievementSlugs,
  hasAchievementPage,
} from "@/lib/games/achievement-pages";
import { isNewAchievement } from "@/lib/games/platinum-drop";
import { similarGames } from "@/lib/games/similar";
import { GameCard } from "@/components/game/game-card";
import { JsonLd } from "@/lib/seo/json-ld";
import { GuideProgress } from "@/components/game/guide-progress";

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
    steps,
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
  const slugs = achievementSlugs(achievements);
  const itemCount = new Map<number, number>();
  for (const it of items) {
    if (it.achievementId) {
      itemCount.set(
        it.achievementId,
        (itemCount.get(it.achievementId) ?? 0) + 1,
      );
    }
  }
  const pageHref = (a: (typeof achievements)[number]) =>
    hasAchievementPage(a, locale, itemCount.get(a.id))
      ? `${guidePath}/conquista/${slugs.get(a.id)}`
      : null;
  const newIds = achievements
    .filter((a) => isNewAchievement(a.createdAt, game.createdAt))
    .map((a) => a.id);
  const similar = similarGames(
    game,
    await getPublishedGames().catch(() => []),
    4,
  );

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
        <GuideProgress
          appId={game.appId}
          achievementIds={achievements.map((a) => a.id)}
          newAchievementIds={newIds}
          path={guidePath}
          profileHref={localePath(locale, "/perfil")}
          labels={{
            label: dict.plat.progress.label,
            platinumTitle: dict.plat.progress.platinumTitle,
            platinumText: dict.plat.progress.platinumText(name),
            shareText: dict.plat.progress.shareText(name),
            guideShareText: dict.game.guideTitle(name),
            sync: dict.plat.progress.sync,
            lostTitle: dict.seo.lostTitle,
            lostText: dict.seo.lostText,
            lostTextOne: dict.seo.lostTextOne,
            lostSee: dict.seo.lostSee,
            share: dict.plat.share,
          }}
        />
      </GameSummary>
      <BuyLinks name={game.nameEn} dict={dict} />
      <Roadmap
        steps={steps}
        achievements={achievements.map((a) => ({
          id: a.id,
          nameEn: a.nameEn,
          namePt: a.namePt,
          missable: a.tags.includes("missable"),
        }))}
        lang={locale}
        dict={dict}
      />
      {items.length > 0 && (
        <Checklist
          appId={game.appId}
          labels={dict.checklist}
          items={items.map((it) => {
            const ach = achievements.find((a) => a.id === it.achievementId);
            return {
              id: it.id,
              name: locale === "pt" ? it.namePt : it.nameEn,
              location: locale === "pt" ? it.locationPt : it.locationEn,
              missable: it.missable,
              group: ach
                ? locale === "pt"
                  ? (ach.namePt ?? ach.nameEn)
                  : ach.nameEn
                : null,
            };
          })}
        />
      )}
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
        <AchievementList
          appId={game.appId}
          labels={{
            unlocked: dict.game.unlocked,
            hideUnlocked: dict.game.hideUnlocked,
            nextEasiest: dict.game.nextEasiest,
            nextHint: dict.game.nextHint,
            sortCommon: dict.game.sortCommon,
            search: dict.game.search,
            allTags: dict.game.allTags,
            noResults: dict.game.noResults,
            spoiler: dict.game.spoiler,
            globalPercent: dict.game.globalPercent,
            hidden: dict.game.hidden,
            tags: dict.game.tags,
            pageLink: dict.seo.tipLink,
            newBadge: dict.seo.newBadge,
          }}
          items={achievements.map((a) => {
            const tipText =
              locale === "pt" ? (a.tipPt ?? a.tipEn) : (a.tipEn ?? a.tipPt);
            return {
              id: a.id,
              name: locale === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn,
              description:
                locale === "pt"
                  ? (a.descriptionPt ?? a.descriptionEn)
                  : a.descriptionEn,
              tipText,
              tip: tipText ? <Markdown>{tipText}</Markdown> : null,
              hidden: a.hidden,
              iconUrl: a.iconUrl,
              globalPercent: a.globalPercent,
              tags: a.tags,
              pageHref: pageHref(a),
              isNew: newIds.includes(a.id),
            };
          })}
        />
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
