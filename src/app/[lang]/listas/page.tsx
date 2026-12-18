import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { gamesForList, lists } from "@/content/lists";
import { hasLocale, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { listsText } from "@/i18n/lists";
import { alternates, localePath } from "@/i18n/urls";
import { getPublishedGames } from "@/lib/games/queries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/listas">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = listsText(lang);
  return {
    title: t.indexTitle,
    description: t.indexDescription,
    alternates: alternates(lang, "/listas"),
    openGraph: {
      title: t.indexTitle,
      description: t.indexDescription,
      locale: ogLocale[lang],
      url: localePath(lang, "/listas"),
    },
  };
}

export default async function ListsIndex({
  params,
}: PageProps<"/[lang]/listas">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = listsText(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <h1 className="text-3xl font-bold tracking-tight">{t.indexHeading}</h1>
      <p className="text-muted-foreground mt-3 max-w-prose">{t.indexIntro}</p>
      <Suspense fallback={<Cards lang={lang} counts={null} />}>
        <WithCounts lang={lang} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function WithCounts({ lang }: { lang: Locale }) {
  const games = await getPublishedGames().catch(() => []);
  const counts = new Map(
    lists.map((l) => [l.slug, gamesForList(l, games).length]),
  );
  return <Cards lang={lang} counts={counts} />;
}

function Cards({
  lang,
  counts,
}: {
  lang: Locale;
  counts: Map<string, number> | null;
}) {
  const t = listsText(lang);
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {lists.map((l) => {
        const n = counts?.get(l.slug);
        return (
          <li key={l.slug}>
            <Link
              href={localePath(lang, `/listas/${l.slug}`)}
              className="group focus-visible:ring-ring/50 block h-full rounded-lg border p-4 outline-none focus-visible:ring-3"
            >
              <p className="font-semibold group-hover:underline">
                {l.text[lang].heading}
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                {l.text[lang].description}
              </p>
              {n !== undefined && (
                <p className="text-primary mt-2 text-xs">{t.games(n)}</p>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
