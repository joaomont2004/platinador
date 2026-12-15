import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GameCard } from "@/components/game/game-card";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { Button } from "@/components/ui/button";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { alternates, localePath } from "@/i18n/urls";
import { searchGames } from "@/lib/games/queries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/jogos">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = getDictionary(lang);
  return {
    title: dict.list.title,
    description: dict.list.description,
    alternates: alternates(lang, "/jogos"),
  };
}

const toInt = (v: string | string[] | undefined, max: number) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n >= 1 && n <= max ? n : undefined;
};

export default async function GamesPage({
  params,
  searchParams,
}: PageProps<"/[lang]/jogos">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <h1 className="text-3xl font-bold tracking-tight">{dict.list.title}</h1>
      <p className="text-muted-foreground mt-2">{dict.list.description}</p>
      <Suspense fallback={<p className="mt-6">{dict.auth.loading}</p>}>
        <Results lang={lang} dict={dict} searchParams={searchParams} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function Results({
  lang,
  dict,
  searchParams,
}: {
  lang: Locale;
  dict: Dictionary;
  searchParams: PageProps<"/[lang]/jogos">["searchParams"];
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  const maxDifficulty = toInt(sp.dificuldade, 10);
  const maxHours = toInt(sp.horas, 1000);
  const list = await searchGames({ q, maxDifficulty, maxHours });
  const L = dict.list;
  const field =
    "border-input bg-background focus-visible:ring-ring/50 h-9 rounded-lg border px-3 text-sm outline-none focus-visible:ring-3";

  return (
    <>
      <form
        action={localePath(lang, "/jogos")}
        className="mt-6 flex flex-wrap items-end gap-3"
      >
        <label className="flex flex-col gap-1 text-sm">
          {L.search}
          <input
            type="search"
            name="q"
            defaultValue={q}
            className={`${field} w-56`}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {L.maxDifficulty}
          <select
            name="dificuldade"
            defaultValue={maxDifficulty ?? ""}
            className={field}
          >
            <option value="">{L.any}</option>
            {[3, 5, 7, 9].map((d) => (
              <option key={d} value={d}>
                ≤ {d}/10
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {L.maxHours}
          <select name="horas" defaultValue={maxHours ?? ""} className={field}>
            <option value="">{L.any}</option>
            {[10, 25, 50, 100].map((h) => (
              <option key={h} value={h}>
                ≤ {h} h
              </option>
            ))}
          </select>
        </label>
        <Button type="submit">{L.searchButton}</Button>
      </form>
      {list.length === 0 ? (
        <p className="text-muted-foreground mt-8">{L.empty}</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((g, i) => (
            <GameCard
              key={g.appId}
              game={g}
              lang={lang}
              dict={dict}
              priority={i === 0}
            />
          ))}
        </div>
      )}
    </>
  );
}
