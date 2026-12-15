import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/urls";
import type { GameListItem } from "@/lib/games/queries";

export function GameCard({
  game,
  lang,
  dict,
  priority = false,
}: {
  game: GameListItem;
  /** Capa acima da dobra no celular: carrega já, com prioridade. */
  priority?: boolean;
  lang: Locale;
  dict: Dictionary;
}) {
  const name = lang === "pt" ? (game.namePt ?? game.nameEn) : game.nameEn;
  return (
    <Link
      href={localePath(lang, `/jogo/${game.slug}`)}
      className="group focus-visible:ring-ring/50 block overflow-hidden rounded-lg border outline-none focus-visible:ring-3"
    >
      {game.headerImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- capa da CDN da Steam
        <img
          src={game.headerImageUrl}
          alt=""
          width={460}
          height={215}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="aspect-[460/215] w-full object-cover"
        />
      ) : (
        <div className="bg-muted aspect-[460/215]" />
      )}
      <div className="p-3">
        <p className="font-medium group-hover:underline">{name}</p>
        <p className="text-muted-foreground mt-1 text-xs">
          {[
            game.difficulty && `${dict.game.difficulty} ${game.difficulty}/10`,
            game.hours && dict.game.hours(game.hours),
            dict.list.achievements(game.achievementCount),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
    </Link>
  );
}
