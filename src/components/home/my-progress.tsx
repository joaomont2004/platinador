import Link from "next/link";
import { ProfileStats } from "@/components/profile/profile-stats";
import { NextUp } from "@/components/profile/next-up";
import { Button, buttonVariants } from "@/components/ui/button";
import { challengeFor, monthKey } from "@/content/challenges";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { homeText, timeAgo } from "@/i18n/home";
import { localePath } from "@/i18n/urls";
import type { SessionUser } from "@/lib/auth/session";
import { getPublishedGames } from "@/lib/games/queries";
import { syncNow } from "@/lib/profile/actions";
import {
  getLibrary,
  getLostPlatinums,
  getProfileState,
  getRecentUnlocks,
} from "@/lib/profile/queries";
import { isPlatinum } from "@/lib/profile/stats";
import { refreshIfStale } from "@/lib/sync/refresh";

/** Painel de quem entrou: o progresso real da Steam no topo da home. */
export async function MyProgress({
  user,
  lang,
  dict,
}: {
  user: SessionUser;
  lang: Locale;
  dict: Dictionary;
}) {
  const t = homeText(lang).me;
  const [state, library, recent, lost, published] = await Promise.all([
    getProfileState(user.id),
    getLibrary(user.id),
    getRecentUnlocks(user.id).catch(() => []),
    getLostPlatinums(user.id).catch(() => []),
    getPublishedGames().catch(() => []),
  ]);
  const syncedAt = state?.steamSyncedAt ?? null;
  const refreshing = refreshIfStale(user.id, syncedAt);
  const challenge = challengeFor(monthKey(new Date()), published);
  const mine = challenge && library.find((g) => g.appId === challenge.appId);
  const pick = (pt: string | null, en: string) =>
    lang === "pt" ? (pt ?? en) : en;

  let challengeLine = t.challengeNotOwned;
  let challengePct: number | null = null;
  if (mine) {
    if (isPlatinum(mine)) {
      challengeLine = t.challengeDone;
      challengePct = 100;
    } else if (mine.total && mine.unlocked !== null) {
      challengeLine = t.challengeOwned(mine.unlocked, mine.total);
      challengePct = Math.round((mine.unlocked / mine.total) * 100);
    } else {
      challengeLine = t.challengeUnknown;
    }
  }

  return (
    <section
      aria-labelledby="meu-progresso"
      className="border-primary/40 mt-8 rounded-xl border p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {user.avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- avatar da CDN da Steam
            <img
              src={user.avatarUrl}
              alt=""
              width={48}
              height={48}
              className="rounded-lg"
            />
          )}
          <div>
            <h2 id="meu-progresso" className="text-xl font-semibold">
              {t.title(user.name)}
            </h2>
            <p className="text-muted-foreground text-sm">
              {t.subtitle}
              {syncedAt && <> · {t.syncedAgo(timeAgo(syncedAt, lang))}</>}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action={syncNow}>
            <input type="hidden" name="lang" value={lang} />
            <input type="hidden" name="from" value="home" />
            <Button type="submit" variant="outline">
              {t.refresh}
            </Button>
          </form>
          <Link href={localePath(lang, "/perfil")} className={buttonVariants()}>
            {t.fullProfile}
          </Link>
        </div>
      </div>

      {refreshing && (
        <p role="status" className="text-muted-foreground mt-3 text-sm">
          {t.refreshing}
        </p>
      )}
      {!syncedAt && (
        <p role="status" className="mt-3 text-sm">
          {t.firstSync}
        </p>
      )}
      {state?.steamProfilePrivate && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-semibold">{t.privateTitle}</p>
          <p className="mt-1">
            {t.privateText}{" "}
            <Link href={localePath(lang, "/perfil")} className="underline">
              {t.fullProfile}
            </Link>
          </p>
        </div>
      )}

      {library.length > 0 && <ProfileStats library={library} dict={dict} />}

      {lost.length > 0 && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-semibold">{t.lostTitle}</p>
          <p className="mt-1">
            {t.lostText(lost.length)}{" "}
            <Link href={localePath(lang, "/perfil")} className="underline">
              {t.lostSee}
            </Link>
          </p>
        </div>
      )}

      {challenge && (
        <div className="bg-card mt-4 rounded-lg border p-4">
          <p className="text-muted-foreground text-xs uppercase">
            {t.challengeTitle}
          </p>
          <p className="mt-1 font-semibold">
            <Link
              href={localePath(lang, `/jogo/${challenge.slug}`)}
              className="hover:underline"
            >
              {pick(challenge.namePt, challenge.nameEn)}
            </Link>
          </p>
          <p className="mt-1 text-sm">{challengeLine}</p>
          {challengePct !== null && (
            <span className="bg-muted mt-2 block h-1.5 max-w-sm overflow-hidden rounded-full">
              <span
                className="bg-primary block h-full"
                style={{ width: `${challengePct}%` }}
              />
            </span>
          )}
          {!state?.publicProfile && (
            <p className="text-muted-foreground mt-3 text-sm">
              {t.publicNudge}{" "}
              <Link href={localePath(lang, "/conta")} className="underline">
                {t.publicNudgeCta}
              </Link>
            </p>
          )}
        </div>
      )}

      <NextUp library={library} lang={lang} dict={dict} limit={3} />

      {recent.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold">{t.recentTitle}</h3>
          <p className="text-muted-foreground text-sm">{t.recentHint}</p>
          <ul className="mt-3 space-y-2">
            {recent.map((a) => (
              <li key={a.achievementId}>
                <Link
                  href={localePath(
                    lang,
                    `/jogo/${a.slug}#conquista-${a.achievementId}`,
                  )}
                  className="hover:bg-muted flex items-center gap-3 rounded-lg p-1.5"
                >
                  {a.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
                    <img
                      src={a.iconUrl}
                      alt=""
                      width={32}
                      height={32}
                      loading="lazy"
                      className="size-8 rounded"
                    />
                  ) : (
                    <span className="bg-muted size-8 rounded" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {pick(a.namePt, a.nameEn)}
                    </span>
                    <span className="text-muted-foreground block truncate text-xs">
                      {pick(a.gamePt, a.gameEn)}
                      {a.unlockedAt && <> · {timeAgo(a.unlockedAt, lang)}</>}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
