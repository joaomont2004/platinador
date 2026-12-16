import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GameCard } from "@/components/game/game-card";
import { ListLinks } from "@/components/game/list-links";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { gamesForList, listBySlug, lists, type ListDef } from "@/content/lists";
import { appUrl } from "@/env";
import { hasLocale, locales, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { listsText } from "@/i18n/lists";
import { alternates, localePath } from "@/i18n/urls";
import { getPublishedGames } from "@/lib/games/queries";
import { JsonLd } from "@/lib/seo/json-ld";

export function generateStaticParams() {
  return locales.flatMap((lang) => lists.map((l) => ({ lang, slug: l.slug })));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/listas/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const def = listBySlug(slug);
  if (!hasLocale(lang) || !def) return {};
  const text = def.text[lang];
  const path = `/listas/${def.slug}`;
  return {
    title: text.title,
    description: text.description,
    alternates: alternates(lang, path),
    openGraph: {
      type: "article",
      title: text.title,
      description: text.description,
      locale: ogLocale[lang],
      url: localePath(lang, path),
    },
  };
}

export default async function ListPage({
  params,
}: PageProps<"/[lang]/listas/[slug]">) {
  const { lang, slug } = await params;
  const def = listBySlug(slug);
  if (!hasLocale(lang) || !def) notFound();
  const dict = getDictionary(lang);
  const t = listsText(lang);
  const text = def.text[lang];
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <nav className="text-muted-foreground text-sm">
        <Link href={localePath(lang, "/listas")} className="hover:underline">
          {t.indexHeading}
        </Link>
      </nav>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{text.heading}</h1>
      <div className="mt-4 max-w-prose space-y-3">
        {text.intro.map((p) => (
          <p key={p.slice(0, 32)}>{p}</p>
        ))}
      </div>
      <Suspense fallback={<p className="mt-6">{dict.auth.loading}</p>}>
        <Games def={def} lang={lang} dict={dict} />
      </Suspense>
      <section aria-labelledby="como" className="mt-10 max-w-prose">
        <h2 id="como" className="text-xl font-semibold">
          {t.howWeChoose}
        </h2>
        <p className="text-muted-foreground mt-2">{text.criteria}</p>
      </section>
      <section aria-labelledby="dicas" className="mt-8 max-w-prose">
        <h2 id="dicas" className="text-xl font-semibold">
          {t.tipsTitle}
        </h2>
        <ul className="mt-2 list-disc space-y-2 pl-5">
          {text.tips.map((tip) => (
            <li key={tip.slice(0, 32)}>{tip}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="outras" className="mt-10">
        <h2 id="outras" className="mb-3 text-xl font-semibold">
          {t.otherLists}
        </h2>
        <ListLinks lists={lists.filter((l) => l !== def)} lang={lang} />
      </section>
    </WithSidebarAd>
  );
}

async function Games({
  def,
  lang,
  dict,
}: {
  def: ListDef;
  lang: Locale;
  dict: Dictionary;
}) {
  const t = listsText(lang);
  const games = gamesForList(def, await getPublishedGames().catch(() => []));
  if (games.length === 0) {
    return <p className="text-muted-foreground mt-8">{t.empty}</p>;
  }
  const name = (g: (typeof games)[number]) =>
    lang === "pt" ? (g.namePt ?? g.nameEn) : g.nameEn;
  const withHours = games.filter((g) => g.hours);
  const avg = withHours.length
    ? Math.round(
        withHours.reduce((s, g) => s + (g.hours ?? 0), 0) / withHours.length,
      )
    : null;
  const shortest = withHours.reduce<(typeof games)[number] | null>(
    (best, g) => (!best || g.hours! < best.hours! ? g : best),
    null,
  );
  const base = appUrl();
  return (
    <section aria-labelledby="jogos" className="mt-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: def.text[lang].heading,
          numberOfItems: games.length,
          itemListElement: games.map((g, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: name(g),
            url: `${base}${localePath(lang, `/jogo/${g.slug}`)}`,
          })),
        }}
      />
      <h2 id="jogos" className="text-xl font-semibold">
        {t.gamesTitle}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">
        {t.summary(games.length, avg)}{" "}
        {shortest?.hours ? t.extremes(name(shortest), shortest.hours) : null}
      </p>
      <ol className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {games.map((g, i) => (
          <li key={g.appId} className="flex flex-col gap-1">
            <span className="text-primary text-sm font-semibold">
              #{i + 1}
              {g.hasMissable ? (
                <span className="text-muted-foreground ml-2 font-normal">
                  · {t.missable}
                </span>
              ) : null}
            </span>
            <GameCard game={g} lang={lang} dict={dict} priority={i === 0} />
          </li>
        ))}
      </ol>
    </section>
  );
}
