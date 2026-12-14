import type { Metadata } from "next";
import { Suspense } from "react";
import { WithSidebarAd } from "@/components/layout/with-sidebar-ad";
import { Button } from "@/components/ui/button";
import { logout, logoutEverywhere } from "@/lib/auth/actions";
import { requireUser } from "@/lib/auth/dal";

export const metadata: Metadata = {
  title: "Minha conta",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <WithSidebarAd>
      <h1 className="text-3xl font-bold tracking-tight">Minha conta</h1>
      <Suspense
        fallback={<p className="text-muted-foreground mt-6">Carregando…</p>}
      >
        <Account />
      </Suspense>
    </WithSidebarAd>
  );
}

async function Account() {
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
            Sair
          </Button>
        </form>
        <form action={logoutEverywhere}>
          <Button type="submit" variant="destructive">
            Sair de todas as sessões
          </Button>
        </form>
      </div>
    </div>
  );
}
