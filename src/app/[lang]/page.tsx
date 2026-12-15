import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GameCard } from "@/components/game/game-card";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { LoginError } from "@/components/login-error";
import { Button } from "@/components/ui/button";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { alternates, localePath } from "@/i18n/urls";
import { getPublishedGames } from "@/lib/games/queries";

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
      <div aria-hidden="true" className="ornament mb-4 max-w-xs">
        <svg viewBox="0 0 10 10" className="size-2.5" fill="none">
          <path d="M5 0.8 9.2 5 5 9.2 0.8 5z" stroke="currentColor" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold sm:text-4xl">{dict.home.heading}</h1>
      <p className="text-muted-foreground mt-3 max-w-prose">
        {dict.home.intro}
      </p>
      <form
        action={localePath(lang, "/jogos")}
        role="search"
        className="mt-6 flex max-w-md gap-2"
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
      <Suspense>
        <Featured lang={lang} dict={dict} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function Featured({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  const games = (await getPublishedGames().catch(() => [])).slice(0, 6);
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
        {games.map((g) => (
          <GameCard key={g.appId} game={g} lang={lang} dict={dict} />
        ))}
      </div>
    </section>
  );
}
