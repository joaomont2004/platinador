import Link from "next/link";
import { TrophyMark } from "@/components/layout/trophy-mark";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import type { PlatinumEntry } from "@/lib/profile/queries";
import { steamIcon } from "./library-list";

/** Estante de platinas: jogos com 100% das conquistas na Steam. */
export function PlatinumShelf({
  platinums,
  lang,
  dict,
}: {
  platinums: PlatinumEntry[];
  lang: Locale;
  dict: Dictionary;
}) {
  const t = dict.plat.shelf;
  const fmt = new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en", {
    dateStyle: "medium",
    timeZone: "America/Sao_Paulo",
  });
  return (
    <section aria-labelledby="platinas" className="mt-8">
      <h2
        id="platinas"
        className="flex items-center gap-2 text-xl font-semibold"
      >
        <TrophyMark className="text-primary size-5" />
        {t.title} ({platinums.length})
      </h2>
      {platinums.length === 0 ? (
        <p className="text-muted-foreground mt-3 text-sm">{t.empty}</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {platinums.map((p) => {
            const body = (
              <>
                {p.iconHash ? (
                  // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
                  <img
                    src={steamIcon(p.appId, p.iconHash)}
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
                  <span className="block truncate text-sm font-medium">
                    {p.name}
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    {p.platinumAt
                      ? fmt.format(p.platinumAt)
                      : t.count(p.total ?? 0)}
                  </span>
                </span>
                <TrophyMark className="text-primary size-5 shrink-0" />
              </>
            );
            const cls =
              "border-primary/40 bg-card flex items-center gap-3 rounded-lg border p-3";
            return (
              <li key={p.appId}>
                {p.guideSlug ? (
                  <Link
                    href={localePath(lang, `/jogo/${p.guideSlug}`)}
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
        </ul>
      )}
      <p className="text-muted-foreground mt-2 text-xs">{t.coverage}</p>
    </section>
  );
}
