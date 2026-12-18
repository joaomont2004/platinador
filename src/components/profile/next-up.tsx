import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import type { LibraryEntry } from "@/lib/profile/queries";
import { pickNext } from "@/lib/profile/stats";
import { steamIcon } from "./library-list";

/** "O que platinar a seguir": jogos mais perto da platina na biblioteca. */
export function NextUp({
  library,
  lang,
  dict,
  limit = 5,
}: {
  library: LibraryEntry[];
  lang: Locale;
  dict: Dictionary;
  limit?: number;
}) {
  const list = pickNext(library, limit);
  if (list.length === 0) return null;
  const t = dict.plat.next;
  return (
    <section aria-labelledby="proximos" className="mt-8">
      <h2 id="proximos" className="text-xl font-semibold">
        {t.title}
      </h2>
      <p className="text-muted-foreground mt-1 text-sm">{t.hint}</p>
      <ol className="mt-4 space-y-3">
        {list.map((g) => {
          const body = (
            <>
              {g.iconHash ? (
                // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
                <img
                  src={steamIcon(g.appId, g.iconHash)}
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="size-10 rounded"
                />
              ) : (
                <span className="bg-muted size-10 rounded" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{g.name}</span>
                <span className="text-muted-foreground block text-xs">
                  {[
                    t.left(g.left),
                    g.hoursLeft !== null ? t.hoursLeft(g.hoursLeft) : null,
                    g.guideDifficulty
                      ? `${dict.game.difficulty} ${g.guideDifficulty}/10`
                      : null,
                    g.guideSlug ? null : t.noGuide,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <span className="bg-muted mt-2 block h-1.5 overflow-hidden rounded-full">
                  <span
                    className="bg-primary block h-full"
                    style={{ width: `${g.pct}%` }}
                  />
                </span>
              </span>
              <span className="text-primary shrink-0 text-lg font-semibold tabular-nums">
                {g.pct}%
              </span>
            </>
          );
          const cls = "bg-card flex items-center gap-3 rounded-lg border p-3";
          return (
            <li key={g.appId}>
              {g.guideSlug ? (
                <Link
                  href={localePath(lang, `/jogo/${g.guideSlug}`)}
                  aria-label={`${t.openGuide}: ${g.name}`}
                  className={cls + " hover:bg-muted"}
                >
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
