import { TrackFromQuery } from "@/components/analytics";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { LibraryList } from "@/components/profile/library-list";
import { Button } from "@/components/ui/button";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { requireUser } from "@/lib/auth/dal";
import { syncNow } from "@/lib/profile/actions";
import {
  getLibrary,
  getLostPlatinums,
  getPlatinums,
  getProfileState,
} from "@/lib/profile/queries";
import { NextUp } from "@/components/profile/next-up";
import { PlatinumShelf } from "@/components/profile/platinum-shelf";
import { ProfileStats } from "@/components/profile/profile-stats";
import { ShareButtons } from "@/components/share-buttons";
import { localePath } from "@/i18n/urls";
import { refreshIfStale } from "@/lib/sync/refresh";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/perfil">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: getDictionary(lang).profile.title, robots: { index: false } };
}

export default async function ProfilePage({
  params,
  searchParams,
}: PageProps<"/[lang]/perfil">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <TrackFromQuery />
      <h1 className="text-3xl font-bold tracking-tight">
        {dict.profile.title}
      </h1>
      <Suspense
        fallback={
          <p className="text-muted-foreground mt-6">{dict.auth.loading}</p>
        }
      >
        <Profile lang={lang} dict={dict} searchParams={searchParams} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function Profile({
  lang,
  dict,
  searchParams,
}: {
  lang: Locale;
  dict: Dictionary;
  searchParams: PageProps<"/[lang]/perfil">["searchParams"];
}) {
  const user = await requireUser();
  const [state, library, sp, lost] = await Promise.all([
    getProfileState(user.id),
    getLibrary(user.id),
    searchParams,
    getLostPlatinums(user.id).catch(() => []),
  ]);
  const platinums = await getPlatinums(library, user.id);
  // Progresso antigo (6 h+) atualiza sozinho depois de responder.
  refreshIfStale(user.id, state?.steamSyncedAt ?? null);
  const P = dict.profile;
  const flash: Record<string, string> = {
    ok: P.synced,
    cooldown: P.cooldown,
    failed: P.failed,
  };
  const message = typeof sp.sync === "string" ? flash[sp.sync] : undefined;
  const fmt = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  });

  return (
    <div className="mt-6">
      <form action={syncNow} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="lang" value={lang} />
        <Button type="submit">{P.sync}</Button>
        <span className="text-muted-foreground text-sm">
          {P.lastSync}:{" "}
          {state?.steamSyncedAt ? fmt.format(state.steamSyncedAt) : P.never}
        </span>
      </form>
      {message && (
        <p role="status" className="mt-3 text-sm">
          {message}
        </p>
      )}
      {state?.steamProfilePrivate && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-semibold">{P.privateTitle}</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {P.privateSteps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
      )}
      <ProfileStats library={library} dict={dict} />
      {state?.publicProfile && state.handle && (
        <ShareButtons
          className="mt-4"
          path={localePath(lang, `/u/${state.handle}`)}
          text={dict.plat.profileShare(user.name)}
          labels={dict.plat.share}
        />
      )}
      {lost.length > 0 && (
        <section
          aria-labelledby="caiu"
          className="mt-8 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4"
        >
          <h2 id="caiu" className="text-lg font-semibold">
            {dict.seo.lostProfileTitle}
          </h2>
          <p className="text-muted-foreground mt-1 text-sm">
            {dict.seo.lostProfileHint}
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            {lost.map((g) => (
              <li key={g.appId}>
                <Link
                  href={localePath(lang, `/jogo/${g.slug}`)}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {lang === "pt" ? (g.namePt ?? g.nameEn) : g.nameEn}
                </Link>{" "}
                <span className="text-muted-foreground">
                  · {dict.plat.next.left(g.missing)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <NextUp library={library} lang={lang} dict={dict} />
      <PlatinumShelf platinums={platinums} lang={lang} dict={dict} />
      <h2 className="mt-8 text-xl font-semibold">
        {P.library} ({library.length})
      </h2>
      <LibraryList games={library} lang={lang} dict={dict} />
    </div>
  );
}
