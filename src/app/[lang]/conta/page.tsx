import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { Button } from "@/components/ui/button";
import { hasLocale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { logout, logoutEverywhere } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/dal";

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
      <h1 className="text-3xl font-bold tracking-tight">{dict.auth.account}</h1>
      <Suspense
        fallback={
          <p className="text-muted-foreground mt-6">{dict.auth.loading}</p>
        }
      >
        <Account dict={dict} />
      </Suspense>
    </WithSidebarAd>
  );
}

async function Account({ dict }: { dict: Dictionary }) {
  const user = await requireUser();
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
    </div>
  );
}
