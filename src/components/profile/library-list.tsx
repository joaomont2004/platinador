import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import type { LibraryEntry } from "@/lib/profile/queries";
import { isPlatinum } from "@/lib/profile/stats";
import { TrophyMark } from "@/components/layout/trophy-mark";

export const steamIcon = (appId: number, hash: string) =>
  `https://media.steampowered.com/steamcommunity/public/images/apps/${appId}/${hash}.jpg`;

export function LibraryList({
  games,
  lang,
  dict,
}: {
  games: LibraryEntry[];
  lang: Locale;
  dict: Dictionary;
}) {
  if (games.length === 0) {
    return (
      <p className="text-muted-foreground mt-4 text-sm">{dict.profile.empty}</p>
    );
  }
  return (
    <ul className="mt-4 divide-y rounded-lg border">
      {games.map((g) => {
        const pct =
          g.total && g.unlocked !== null
            ? Math.round((g.unlocked / g.total) * 100)
            : null;
        return (
          <li key={g.appId} className="flex items-center gap-3 p-3">
            {g.iconHash ? (
              // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
              <img
                src={steamIcon(g.appId, g.iconHash)}
                alt=""
                width={32}
                height={32}
                loading="lazy"
                className="size-8 rounded"
              />
            ) : (
              <span className="bg-muted size-8 rounded" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {g.guideSlug ? (
                  <Link
                    href={localePath(lang, `/jogo/${g.guideSlug}`)}
                    className="hover:underline"
                  >
                    {g.name}
                  </Link>
                ) : (
                  g.name
                )}
                {g.guideSlug && (
                  <span className="bg-primary text-primary-foreground ml-2 rounded px-1.5 py-0.5 text-xs font-normal">
                    {dict.profile.hasGuide}
                  </span>
                )}
              </p>
              <p className="text-muted-foreground text-xs">
                {dict.profile.hours(g.playtimeMinutes)}
              </p>
            </div>
            {pct !== null && (
              <div className="w-28 shrink-0">
                <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {isPlatinum(g) ? (
                  <p className="text-primary mt-1 flex items-center justify-end gap-1 text-xs font-medium">
                    <TrophyMark className="size-3.5" />
                    {dict.plat.shelf.badge}
                  </p>
                ) : (
                  <p className="text-muted-foreground mt-1 text-right text-xs tabular-nums">
                    {g.unlocked}/{g.total} · {pct}%
                  </p>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
