import { TrackFromQuery } from "@/components/analytics";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { Button } from "@/components/ui/button";
import { hasLocale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { logout, logoutEverywhere } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/dal";
import { deleteAccount, setPublicProfile } from "@/lib/profile/actions";
import { getProfileState } from "@/lib/profile/queries";
import { appUrl } from "@/env";
import Link from "next/link";
import { localePath } from "@/i18n/urls";
import type { Locale } from "@/i18n/config";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/conta">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return {
    title: getDictionary(lang).auth.account,
    robots: { index: false },
  };
}

export default async function AccountPage({
  params,
}: PageProps<"/[lang]/conta">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <WithSidebarAd adLabel={dict.site.ad}>
      <TrackFromQuery />
      <h1 className="text-3xl font-bold tracking-tight">{dict.auth.account}</h1>
      <Suspense
        fallback={
          <p className="text-muted-foreground mt-6">{dict.auth.loading}</p>
        }
      >
        <Account dict={dict} lang={lang} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function Account({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const user = await requireUser();
  const state = await getProfileState(user.id);
  const P = dict.profile;
  return (
    <div className="mt-6 space-y-6">
      <div className="flex items-center gap-4">
        {user.avatarUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- avatar vem da CDN da Steam
          <img
            src={user.avatarUrl}
            alt=""
            width={64}
            height={64}
            className="rounded-lg"
          />
        )}
        <div>
          <p className="text-lg font-semibold">{user.name}</p>
          <p className="text-muted-foreground text-sm">
            SteamID {user.steamId}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <form action={logout}>
          <Button type="submit" variant="outline">
            {dict.auth.signOut}
          </Button>
        </form>
        <form action={logoutEverywhere}>
          <Button type="submit" variant="destructive">
            {dict.auth.signOutAll}
          </Button>
        </form>
      </div>

      <p>
        <Link
          href={localePath(lang, "/perfil")}
          className="underline underline-offset-4"
        >
          {P.viewProfile}
        </Link>
      </p>

      <section className="rounded-lg border p-4">
        <h2 className="font-semibold">{P.publicProfile}</h2>
        {state?.publicProfile && state.handle ? (
          <p className="mt-1 text-sm">
            {P.publicOn}{" "}
            <Link
              href={localePath(lang, `/u/${state.handle}`)}
              className="underline underline-offset-4"
            >
              {`${appUrl()}${localePath(lang, `/u/${state.handle}`)}`}
            </Link>
          </p>
        ) : (
          <p className="text-muted-foreground mt-1 text-sm">{P.publicOff}</p>
        )}
        <form action={setPublicProfile} className="mt-3">
          <input type="hidden" name="lang" value={lang} />
          <input
            type="hidden"
            name="enable"
            value={state?.publicProfile ? "0" : "1"}
          />
          <Button type="submit" variant="outline">
            {state?.publicProfile ? P.disablePublic : P.enablePublic}
          </Button>
        </form>
      </section>

      <section className="border-destructive/40 rounded-lg border p-4">
        <h2 className="text-destructive font-semibold">{P.deleteTitle}</h2>
        <p className="text-muted-foreground mt-1 text-sm">{P.deleteText}</p>
        <form action={deleteAccount} className="mt-3 space-y-3">
          <input type="hidden" name="lang" value={lang} />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="confirm"
              value="1"
              required
              className="size-4"
            />
            {P.deleteConfirm}
          </label>
          <Button type="submit" variant="destructive">
            {P.deleteButton}
          </Button>
        </form>
      </section>
    </div>
  );
}
