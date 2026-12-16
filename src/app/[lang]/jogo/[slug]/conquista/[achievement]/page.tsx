import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { Markdown } from "@/components/markdown";
import { appUrl } from "@/env";
import { hasLocale, locales, ogLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import {
  achievementSlugs,
  hasAchievementPage,
  ownTip,
  plainText,
} from "@/lib/games/achievement-pages";
import { getGameWithAchievements } from "@/lib/games/queries";
import { formatPercent } from "@/lib/games/stats";
import { achievementsInStep } from "@/lib/games/step-missables";
import { JsonLd } from "@/lib/seo/json-ld";

// Cache Components exige ao menos um param; as páginas são geradas na 1ª
// visita e ficam em cache junto com o guia (cacheLife "days").
const PLACEHOLDER = "__placeholder__";

export function generateStaticParams() {
  return [{ lang: "pt", slug: PLACEHOLDER, achievement: PLACEHOLDER }];
}

type Params = { lang: string; slug: string; achievement: string };

/** Conquista + contexto do guia; null quando não há página (404). */
async function load({ lang, slug, achievement }: Params) {
  if (!hasLocale(lang) || slug === PLACEHOLDER) return null;
  const data = await getGameWithAchievements(slug);
  if (!data || data.game.status !== "published") return null;
  const slugs = achievementSlugs(data.achievements);
  const ach = data.achievements.find((a) => slugs.get(a.id) === achievement);
  if (!ach) return null;
  const items = data.items.filter((i) => i.achievementId === ach.id);
  const available = locales.filter((l) =>
    hasAchievementPage(ach, l, items.length),
  );
  if (!available.includes(lang)) return null;
  const countItems = (id: number) =>
    data.items.filter((i) => i.achievementId === id).length;
  const siblings = data.achievements.filter(
    (a) => a.id !== ach.id && hasAchievementPage(a, lang, countItems(a.id)),
  );
  return { ...data, lang, ach, items, available, slugs, siblings };
}

const achName = (a: { nameEn: string; namePt: string | null }, lang: Locale) =>
  lang === "pt" ? (a.namePt ?? a.nameEn) : a.nameEn;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/jogo/[slug]/conquista/[achievement]">): Promise<Metadata> {
  const p = await params;
  const data = await load(p);
  if (!data) return {};
  const { game, ach, lang, available } = data;
  const dict = getDictionary(lang);
  const gName = achName(game, lang);
  const aName = achName(ach, lang);
  const path = `/jogo/${game.slug}/conquista/${p.achievement}`;
  const base = appUrl();
  const title = dict.seo.achievementTitle(aName, gName);
  const description = plainText(ownTip(ach, lang));
  return {
    title,
    description,
    alternates: {
      canonical: `${base}${localePath(lang, path)}`,
      languages: {
        ...Object.fromEntries(
          available.map((l) => [
            l === "pt" ? "pt-BR" : l,
            `${base}${localePath(l, path)}`,
          ]),
        ),
        "x-default": `${base}${localePath(available.includes("pt") ? "pt" : available[0], path)}`,
      },
    },
    openGraph: {
      type: "article",
      title,
      description,
      locale: ogLocale[lang],
      url: localePath(lang, path),
      images: game.headerImageUrl ? [game.headerImageUrl] : undefined,
    },
  };
}

export default async function AchievementPage({
  params,
}: PageProps<"/[lang]/jogo/[slug]/conquista/[achievement]">) {
  const p = await params;
  const data = await load(p);
  if (!data) notFound();
  const { game, ach, lang, items, steps, slugs, siblings } = data;
  const dict = getDictionary(lang);
  const gName = achName(game, lang);
  const aName = achName(ach, lang);
  const base = appUrl();
  const guidePath = localePath(lang, `/jogo/${game.slug}`);
  const url = `${base}${guidePath}/conquista/${p.achievement}`;
  const tip = ownTip(ach, lang);
  const description =
    lang === "pt"
      ? (ach.descriptionPt ?? ach.descriptionEn)
      : ach.descriptionEn;
  const stepsWithIt = steps
    .map((s, i) => ({ s, n: i + 1 }))
    .filter(
      ({ s }) =>
        achievementsInStep(lang === "pt" ? s.bodyPt : s.bodyEn, [ach]).length >
        0,
    );

  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: dict.seo.achievementTitle(aName, gName),
              description: plainText(tip),
              inLanguage: lang === "pt" ? "pt-BR" : "en",
              image: ach.iconUrl ?? game.headerImageUrl ?? undefined,
              datePublished: ach.createdAt.toISOString(),
              dateModified: (
                data.contentUpdatedAt ?? ach.updatedAt
              ).toISOString(),
              mainEntityOfPage: url,
              isPartOf: { "@type": "Article", url: `${base}${guidePath}` },
              about: { "@type": "VideoGame", name: game.nameEn },
              author: {
                "@type": "Organization",
                name: dict.site.name,
                url: base,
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
                  item: `${base}${localePath(lang)}`,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: dict.game.games,
                  item: `${base}${localePath(lang, "/jogos")}`,
                },
                {
                  "@type": "ListItem",
                  position: 3,
                  name: gName,
                  item: `${base}${guidePath}`,
                },
                { "@type": "ListItem", position: 4, name: aName, item: url },
              ],
            },
          ],
        }}
      />
      <nav aria-label="breadcrumb" className="text-muted-foreground text-sm">
        <Link href={localePath(lang)} className="hover:underline">
          {dict.game.home}
        </Link>{" "}
        /{" "}
        <Link href={localePath(lang, "/jogos")} className="hover:underline">
          {dict.game.games}
        </Link>{" "}
        /{" "}
        <Link href={guidePath} className="hover:underline">
          {gName}
        </Link>{" "}
        / <span aria-current="page">{aName}</span>
      </nav>

      <header className="mt-4 flex items-start gap-4">
        {ach.iconUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
          <img
            src={ach.iconUrl}
            alt=""
            width={64}
            height={64}
            fetchPriority="high"
            className="bg-muted size-16 shrink-0 rounded"
          />
        ) : (
          <span className="bg-muted size-16 shrink-0 rounded" />
        )}
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight">
            {dict.seo.achievementHeading(aName)}
          </h1>
          <p className="text-muted-foreground mt-1">
            {gName}
            {description && <> · {description}</>}
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
            {ach.globalPercent !== null && (
              <li className="bg-muted rounded px-1.5 py-0.5">
                {formatPercent(ach.globalPercent, lang)}{" "}
                {dict.game.globalPercent}
              </li>
            )}
            {ach.hidden && (
              <li className="bg-muted rounded px-1.5 py-0.5">
                {dict.game.hidden}
              </li>
            )}
            {ach.tags.map((t) => (
              <li key={t} className="bg-muted rounded px-1.5 py-0.5">
                {dict.game.tags[t] ?? t}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <section aria-labelledby="como" className="mt-8">
        <h2 id="como" className="text-xl font-semibold">
          {dict.seo.howTo}
        </h2>
        <Markdown className="mt-3">{tip}</Markdown>
      </section>

      {items.length > 0 && (
        <section aria-labelledby="itens" className="mt-8">
          <h2 id="itens" className="text-xl font-semibold">
            {dict.seo.checklistTitle} ({items.length})
          </h2>
          <ul className="mt-3 divide-y rounded-lg border text-sm">
            {items.map((it) => {
              const loc = lang === "pt" ? it.locationPt : it.locationEn;
              return (
                <li key={it.id} className="p-3">
                  <span className="font-medium">
                    {lang === "pt" ? it.namePt : it.nameEn}
                  </span>
                  {it.missable && (
                    <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-xs text-amber-900 dark:text-amber-200">
                      {dict.game.tags.missable}
                    </span>
                  )}
                  {loc && <p className="text-muted-foreground">{loc}</p>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {stepsWithIt.length > 0 && (
        <section aria-labelledby="etapas" className="mt-8">
          <h2 id="etapas" className="text-xl font-semibold">
            {dict.seo.inSteps}
          </h2>
          <ul className="mt-3 space-y-1 text-sm">
            {stepsWithIt.map(({ s, n }) => (
              <li key={s.id}>
                <Link
                  href={`${guidePath}#etapa-${n}`}
                  className="underline-offset-4 hover:underline"
                >
                  {dict.game.step(n)}: {lang === "pt" ? s.titlePt : s.titleEn}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-card mt-8 rounded-lg border p-4">
        <p className="font-semibold">{dict.seo.fullGuide(gName)}</p>
        <p className="text-muted-foreground mt-1 text-sm">
          {[
            game.difficulty && `${dict.game.difficulty} ${game.difficulty}/10`,
            game.hours && dict.game.hours(game.hours),
            `${game.achievementCount} ${dict.game.achievements.toLowerCase()}`,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <Link
          href={`${guidePath}#conquista-${ach.id}`}
          className="text-primary mt-2 inline-block text-sm font-medium underline-offset-4 hover:underline"
        >
          {dict.seo.openFullGuide} →
        </Link>
      </section>

      {siblings.length > 0 && (
        <section aria-labelledby="outras" className="mt-8">
          <h2 id="outras" className="text-xl font-semibold">
            {dict.seo.moreAchievements(gName)}
          </h2>
          <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
            {siblings.slice(0, 30).map((a) => (
              <li key={a.id}>
                <Link
                  href={`${guidePath}/conquista/${slugs.get(a.id)}`}
                  className="underline-offset-4 hover:underline"
                >
                  {achName(a, lang)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </WithSidebarAd>
  );
}
