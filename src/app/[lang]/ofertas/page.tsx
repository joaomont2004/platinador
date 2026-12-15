import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ofertasText } from "@/i18n/ofertas";
import { alternates, localePath } from "@/i18n/urls";
import { getPublishedGames } from "@/lib/games/queries";
import { publicConfig } from "@/lib/public-config";
import { getSteamPrices } from "@/lib/steam/prices";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/ofertas">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = ofertasText(lang);
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/ofertas"),
  };
}

export default async function OfertasPage({
  params,
}: PageProps<"/[lang]/ofertas">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = ofertasText(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
      <p className="text-muted-foreground mt-2">{t.description}</p>
      <Suspense fallback={<p className="mt-6">{dict.auth.loading}</p>}>
        <Deals lang={lang} />
      </Suspense>
      <p className="text-muted-foreground mt-8 text-xs">{t.note}</p>
    </WithSidebarAd>
  );
}

async function Deals({ lang }: { lang: Locale }) {
  const t = ofertasText(lang);
  const games = await getPublishedGames().catch(() => []);
  const prices = await getSteamPrices(games.map((g) => g.appId));
  const deals = games
    .flatMap((g) => {
      const price = prices.get(g.appId);
      return price && price.discountPercent > 0 ? [{ game: g, price }] : [];
    })
    .sort((a, b) => b.price.discountPercent - a.price.discountPercent);

  if (deals.length === 0) {
    return <p className="text-muted-foreground mt-8">{t.empty}</p>;
  }
  const stores = publicConfig.affiliates;
  return (
    <>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {deals.map(({ game, price }, i) => {
          const name =
            lang === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn;
          return (
            <li key={game.appId} className="overflow-hidden rounded-lg border">
              {game.headerImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- capa da CDN da Steam
                <img
                  src={game.headerImageUrl}
                  alt=""
                  width={460}
                  height={215}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  decoding="async"
                  className="aspect-[460/215] w-full object-cover"
                />
              ) : (
                <div className="bg-muted aspect-[460/215]" />
              )}
              <div className="p-3">
                <p className="font-medium">{name}</p>
                <p className="mt-2 flex flex-wrap items-baseline gap-2">
                  <span className="bg-muted rounded-lg border px-2 py-0.5 text-sm font-medium">
                    -{price.discountPercent}%
                  </span>
                  <span className="text-muted-foreground text-sm line-through">
                    {price.initialFormatted}
                  </span>
                  <span className="font-semibold">{price.finalFormatted}</span>
                </p>
                <p className="mt-3 flex flex-wrap gap-4 text-sm">
                  <a
                    href={`https://store.steampowered.com/app/${game.appId}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline"
                  >
                    {t.viewOnSteam}
                  </a>
                  <Link
                    href={localePath(lang, `/jogo/${game.slug}`)}
                    className="underline"
                  >
                    {t.viewGuide}
                  </Link>
                </p>
                {stores.length > 0 && (
                  <p className="text-muted-foreground mt-2 flex flex-wrap gap-3 text-xs">
                    <span>{t.buyElsewhere}</span>
                    {stores.map((s) => (
                      <a
                        key={s.store}
                        href={s.url.replaceAll(
                          "{q}",
                          encodeURIComponent(game.nameEn),
                        )}
                        target="_blank"
                        rel="sponsored nofollow noopener noreferrer"
                        className="underline"
                      >
                        {s.store}
                      </a>
                    ))}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {stores.length > 0 && (
        <p className="text-muted-foreground mt-4 text-xs">{t.affiliateNote}</p>
      )}
    </>
  );
}
