import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AchievementList } from "@/components/game/achievement-list";
import { Checklist } from "@/components/game/checklist";
import {
  achievementListProps,
  checklistProps,
  guideProgressProps,
  roadmapProps,
} from "@/components/game/guide-props";
import { GuideProgress } from "@/components/game/guide-progress";
import { Roadmap } from "@/components/game/roadmap";
import { appUrl } from "@/env";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { overlayTexts } from "@/i18n/overlay";
import { localePath } from "@/i18n/urls";
import {
  getGameWithAchievements,
  getPublishedGames,
} from "@/lib/games/queries";

// Mesmo esquema da página do guia: marcador para o build sem banco.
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

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/jogo/[slug]/overlay">): Promise<Metadata> {
  const { lang, slug } = await params;
  const data = await load(lang, slug);
  if (!data) return {};
  const { game, lang: locale } = data;
  const name = locale === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn;
  return {
    title: overlayTexts[locale].title(name),
    alternates: {
      canonical: `${appUrl()}${localePath(locale, `/jogo/${game.slug}`)}`,
    },
    robots: { index: false, follow: true },
  };
}

export default async function OverlayPage({
  params,
}: PageProps<"/[lang]/jogo/[slug]/overlay">) {
  const { lang, slug } = await params;
  const data = await load(lang, slug);
  if (!data) notFound();
  const { game, achievements, items, lang: locale } = data;
  const dict = getDictionary(locale);
  const t = overlayTexts[locale];
  const name = locale === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn;
  const guidePath = localePath(locale, `/jogo/${game.slug}`);
  const ctx = {
    data,
    locale,
    dict,
    name,
    guidePath,
    profileHref: localePath(locale, "/perfil"),
  };
  const missable = achievements.filter((a) => a.tags.includes("missable"));

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 [&_button]:min-h-11 [&_select]:min-h-11">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="min-w-0 flex-1 text-xl font-bold tracking-tight">
          {name}
        </h1>
        <Link
          href={guidePath}
          className="inline-flex min-h-11 items-center rounded-md border px-4 text-sm font-medium"
        >
          {t.fullGuide}
        </Link>
        <div className="w-full">
          <GuideProgress {...guideProgressProps(ctx)} />
        </div>
      </header>
      {missable.length > 0 && (
        <section
          aria-labelledby="perdiveis"
          className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-amber-900 dark:text-amber-200"
        >
          <h2 id="perdiveis" className="mb-2 font-semibold">
            ⚠ {t.missable} ({missable.length})
          </h2>
          <ul className="space-y-1 text-sm">
            {missable.map((a) => (
              <li key={a.id} className="flex min-h-11 items-center">
                {locale === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn}
              </li>
            ))}
          </ul>
        </section>
      )}
      <Roadmap {...roadmapProps(ctx)} />
      {items.length > 0 && <Checklist {...checklistProps(ctx)} />}
      <section aria-labelledby="conquistas">
        <h2 id="conquistas" className="mb-4 text-lg font-semibold">
          {dict.game.achievements} ({achievements.length})
        </h2>
        <AchievementList {...achievementListProps(ctx)} />
      </section>
    </div>
  );
}
