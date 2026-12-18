import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getCurrentUser } from "@/lib/auth/dal";
import { ConnectSteam } from "./connect-steam";
import { MyProgress } from "./my-progress";

/** Lê a sessão: renderize dentro de <Suspense>. */
export async function HomeHero({
  lang,
  dict,
}: {
  lang: Locale;
  dict: Dictionary;
}) {
  const user = await getCurrentUser();
  if (!user) return <ConnectSteam lang={lang} />;
  return <MyProgress user={user} lang={lang} dict={dict} />;
}

/** Reserva o espaço do painel enquanto a sessão é lida (sem pulo de layout). */
export function HomeHeroSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="bg-muted/40 mt-8 h-72 animate-pulse rounded-xl border"
    />
  );
}
