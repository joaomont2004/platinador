import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { TrackFromQuery } from "@/components/analytics";
import { HomeHero, HomeHeroSkeleton } from "@/components/home/home-hero";
import { GameCard } from "@/components/game/game-card";
import { ListLinks } from "@/components/game/list-links";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { LoginError } from "@/components/login-error";
import { Button, buttonVariants } from "@/components/ui/button";
import { challengeFor, monthKey } from "@/content/challenges";
import { lists } from "@/content/lists";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { homeText } from "@/i18n/home";
import { listsText } from "@/i18n/lists";
import { rankingText } from "@/i18n/ranking";
import { alternates, localePath } from "@/i18n/urls";
import { getPublishedGames, pickFeatured } from "@/lib/games/queries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { alternates: alternates(lang) };
}

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <Suspense>
        <LoginError message={dict.home.loginError} />
      </Suspense>
      <h1 className="text-3xl font-bold tracking-tight">{dict.home.heading}</h1>
      <p className="text-muted-foreground mt-3 max-w-prose">
        {homeText(lang).intro}
      </p>
      <TrackFromQuery />
      <Suspense fallback={<HomeHeroSkeleton />}>
        <HomeHero lang={lang} dict={dict} />
      </Suspense>
      <form
        action={localePath(lang, "/jogos")}
        role="search"
        className="mt-8 flex max-w-md gap-2"
      >
        <label htmlFor="home-search" className="sr-only">
          {dict.list.search}
        </label>
        <input
          id="home-search"
          type="search"
          name="q"
          placeholder={dict.list.search}
          className="border-input bg-background focus-visible:ring-ring/50 h-9 flex-1 rounded-lg border px-3 text-sm outline-none focus-visible:ring-3"
        />
        <Button type="submit">{dict.list.searchButton}</Button>
      </form>
      <Suspense fallback={null}>
        <ChallengeCard lang={lang} />
      </Suspense>
      <Suspense>
        <Featured lang={lang} dict={dict} />
      </Suspense>
      <section aria-labelledby="listas" className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 id="listas" className="text-xl font-semibold">
            {listsText(lang).homeTitle}
          </h2>
          <Link
            href={localePath(lang, "/listas")}
            className="text-sm hover:underline"
          >
            {listsText(lang).allLists}
          </Link>
        </div>
        <ListLinks lists={lists} lang={lang} className="mt-4" />
      </section>
    </WithSidebarAd>
  );
}

async function ChallengeCard({ lang }: { lang: Locale }) {
  await connection(); // o mês do desafio muda na virada; não congelar no build
  const t = rankingText(lang);
  const month = monthKey(new Date());
  const game = challengeFor(month, await getPublishedGames().catch(() => []));
  if (!game) return null;
  const name = lang === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn;
  return (
    <section
      aria-label={t.challenge}
      className="mt-8 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
    >
      <div>
        <p className="font-semibold">{t.badge(t.monthLabel(month), name)}</p>
        <p className="text-muted-foreground mt-1 text-sm">{t.homeCardText}</p>
      </div>
      <div className="flex gap-2">
        <Link
          href={localePath(lang, `/jogo/${game.slug}`)}
          className={buttonVariants()}
        >
          {t.viewGuide}
        </Link>
        <Link
          href={localePath(lang, "/ranking")}
          className={buttonVariants({ variant: "outline" })}
        >
          {t.seeRanking}
        </Link>
      </div>
    </section>
  );
}

async function Featured({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const games = pickFeatured(await getPublishedGames().catch(() => []));
  if (games.length === 0) return null;
  return (
    <section aria-labelledby="destaques" className="mt-10">
      <div className="flex items-baseline justify-between">
        <h2 id="destaques" className="text-xl font-semibold">
          {dict.list.featured}
        </h2>
        <Link
          href={localePath(lang, "/jogos")}
          className="text-sm hover:underline"
        >
          {dict.list.seeAll}
        </Link>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {games.map((g, i) => (
          <GameCard
            key={g.appId}
            game={g}
            lang={lang}
            dict={dict}
            priority={i === 0}
          />
        ))}
      </div>
    </section>
  );
}
