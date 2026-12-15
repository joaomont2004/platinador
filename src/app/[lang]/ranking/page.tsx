import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { TrophyMark } from "@/components/layout/trophy-mark";
import { buttonVariants } from "@/components/ui/button";
import { challengeFor, monthKey } from "@/content/challenges";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { rankingText } from "@/i18n/ranking";
import { alternates, localePath } from "@/i18n/urls";
import { getPublishedGames } from "@/lib/games/queries";
import { getChallengeBoard, getPlatinumRanking } from "@/lib/ranking/queries";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/ranking">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = rankingText(lang);
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, "/ranking"),
  };
}

export default async function RankingPage({
  params,
}: PageProps<"/[lang]/ranking">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const t = rankingText(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
      <Suspense
        fallback={
          <p className="text-muted-foreground mt-6">{dict.auth.loading}</p>
        }
      >
        <RankingContent lang={lang} dict={dict} />
      </Suspense>
    </WithSidebarAd>
  );
}

function Avatar({ url }: { url: string | null }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element -- avatar da CDN da Steam
    <img
      src={url}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      className="size-8 rounded"
    />
  ) : (
    <span className="bg-muted size-8 rounded" />
  );
}

async function RankingContent({
  lang,
  dict,
}: {
  lang: Locale;
  dict: Dictionary;
}) {
  await connection(); // perfis públicos mudam a qualquer hora
  const t = rankingText(lang);
  const month = monthKey(new Date());
  const published = await getPublishedGames();
  const game = challengeFor(month, published);
  const [board, ranking] = await Promise.all([
    game ? getChallengeBoard(game.appId, month) : Promise.resolve([]),
    getPlatinumRanking(50),
  ]);
  const fmt = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en", {
    dateStyle: "medium",
    timeZone: "America/Sao_Paulo",
  });
  const gameName = game
    ? lang === "pt"
      ? (game.namePt ?? game.nameEn)
      : game.nameEn
    : "";
  return (
    <>
      <section aria-labelledby="desafio" className="mt-6">
        <h2 id="desafio" className="text-xl font-semibold">
          {t.challenge} · {t.monthLabel(month)}
        </h2>
        {game ? (
          <div className="mt-3 overflow-hidden rounded-lg border sm:flex">
            {game.headerImageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- capa da CDN da Steam
              <img
                src={game.headerImageUrl}
                alt=""
                width={460}
                height={215}
                decoding="async"
                className="aspect-[460/215] w-full object-cover sm:w-80"
              />
            ) : (
              <div className="bg-muted aspect-[460/215] w-full sm:w-80" />
            )}
            <div className="p-4">
              <p className="text-lg font-semibold">{gameName}</p>
              <p className="text-muted-foreground mt-1 text-sm">
                {[
                  game.difficulty &&
                    `${dict.game.difficulty} ${game.difficulty}/10`,
                  game.hours && dict.game.hours(game.hours),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-3 text-sm">{t.challengeText}</p>
              <Link
                href={localePath(lang, `/jogo/${game.slug}`)}
                className={buttonVariants({ className: "mt-3" })}
              >
                {t.viewGuide}
              </Link>
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground mt-3 text-sm">{t.noChallenge}</p>
        )}
        {game && (
          <>
            <h3 className="mt-6 font-semibold">{t.boardTitle}</h3>
            {board.length === 0 ? (
              <p className="text-muted-foreground mt-2 text-sm">
                {t.boardEmpty}
              </p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {board.map((r) => (
                  <li
                    key={r.handle}
                    className={
                      "bg-card flex items-center gap-3 rounded-lg border p-3 " +
                      (r.onTime ? "border-primary/40" : "")
                    }
                  >
                    <Avatar url={r.avatarUrl} />
                    <span className="min-w-0 flex-1">
                      <Link
                        href={localePath(lang, `/u/${r.handle}`)}
                        className="block truncate text-sm font-medium hover:underline"
                      >
                        {r.name}
                      </Link>
                      <span className="text-muted-foreground block text-xs">
                        {r.platinumAt ? fmt.format(r.platinumAt) : t.noDate} ·{" "}
                        {r.onTime ? t.onTime : t.late}
                      </span>
                    </span>
                    {r.onTime && (
                      <TrophyMark className="text-primary size-5 shrink-0" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </section>

      <section aria-labelledby="ranking" className="mt-10">
        <h2 id="ranking" className="text-xl font-semibold">
          {t.rankingTitle}
        </h2>
        {ranking.length === 0 ? (
          <div className="mt-3">
            <p className="text-muted-foreground text-sm">{t.emptyRanking}</p>
            <Link
              href={localePath(lang, "/perfil")}
              className={buttonVariants({ className: "mt-3" })}
            >
              {t.goProfile}
            </Link>
          </div>
        ) : (
          <ol className="mt-3 space-y-2">
            {ranking.map((r, i) => (
              <li
                key={r.handle}
                className="bg-card flex items-center gap-3 rounded-lg border p-3"
              >
                <span
                  className="text-muted-foreground w-8 text-right text-sm tabular-nums"
                  aria-label={t.position}
                >
                  {i + 1}
                </span>
                <Avatar url={r.avatarUrl} />
                <Link
                  href={localePath(lang, `/u/${r.handle}`)}
                  className="min-w-0 flex-1 truncate text-sm font-medium hover:underline"
                >
                  {r.name}
                </Link>
                <span className="text-sm tabular-nums">
                  {t.platinums(r.platinums)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
