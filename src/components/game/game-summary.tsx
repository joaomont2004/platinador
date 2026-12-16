import type { ReactNode } from "react";
import { Markdown } from "@/components/markdown";
import type { Game } from "@/db/schema";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatPercent } from "@/lib/games/stats";

/** Cabeçalho: capa, números do guia e avisos. */
export function GameSummary({
  game,
  name,
  summary,
  buggedCount,
  rarest,
  updatedAt,
  lang,
  dict,
  children,
}: {
  game: Game;
  name: string;
  summary: string | null;
  buggedCount: number;
  rarest: number | null;
  /** Última mudança no conteúdo do guia. */
  updatedAt: Date | null;
  lang: Locale;
  dict: Dictionary;
  /** Ações abaixo do resumo (compartilhar, progresso). */
  children?: ReactNode;
}) {
  const g = dict.game;
  const stats = [
    {
      label: g.difficulty,
      value: game.difficulty ? `${game.difficulty}/10` : g.notRated,
    },
    {
      label: g.hoursLabel,
      value: game.hours ? g.hours(game.hours) : g.notRated,
    },
    {
      label: g.achievements,
      value: String(game.achievementCount),
    },
    ...(rarest !== null
      ? [
          {
            label: dict.plat.rarest,
            value: formatPercent(rarest, lang),
            title: `${formatPercent(rarest, lang)} ${dict.plat.rarestHint}`,
          },
        ]
      : []),
    ...(game.playthroughs
      ? [{ label: "", value: g.playthroughs(game.playthroughs) }]
      : []),
  ];
  const f = dict.plat.facts;
  const warnings = [
    game.hasMissable && g.missable,
    game.hasOnline && g.online,
    buggedCount > 0 && g.bugged(buggedCount),
    game.freeRoam === false && f.freeRoamNo,
  ].filter(Boolean) as string[];
  // Boas notícias da ficha (estilo "dificuldade não afeta").
  const facts = [
    game.difficultyAffects === false && f.difficultyNo,
    game.difficultyAffects === true && f.difficultyYes,
    game.freeRoam === true && f.freeRoamYes,
  ].filter(Boolean) as string[];

  return (
    <section className="mt-4 flex flex-col gap-5 sm:flex-row">
      {game.headerImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- capa da CDN da Steam
        <img
          src={game.headerImageUrl}
          alt={name}
          width={460}
          height={215}
          fetchPriority="high"
          // self-start: sem isso a linha flex estica a capa até a altura do
          // texto ao lado e o object-cover corta a arte (ex.: "DAR" no DS3).
          className="bg-muted aspect-[460/215] h-auto w-full shrink-0 self-start rounded-lg border object-cover sm:w-80"
        />
      )}
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {g.guideTitle(name)}
        </h1>
        <dl className="mt-3 flex flex-wrap gap-2 text-sm">
          {stats.map((s) => (
            <div
              key={s.label + s.value}
              title={"title" in s ? s.title : undefined}
              className="bg-muted flex gap-1 rounded-md px-2 py-1"
            >
              {s.label && <dt className="text-muted-foreground">{s.label}</dt>}
              <dd className="font-medium">{s.value}</dd>
            </div>
          ))}
        </dl>
        {warnings.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm">
            {warnings.map((w) => (
              <li
                key={w}
                className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-amber-900 dark:text-amber-200"
              >
                ⚠ {w}
              </li>
            ))}
          </ul>
        )}
        {facts.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {facts.map((t) => (
              <li
                key={t}
                className="text-muted-foreground rounded-md border px-2 py-1"
              >
                ✓ {t}
              </li>
            ))}
          </ul>
        )}
        {summary && (
          <Markdown className="text-muted-foreground mt-3 max-w-prose">
            {summary}
          </Markdown>
        )}
        {updatedAt && (
          <p className="text-muted-foreground mt-3 text-xs">
            {f.updated(
              new Intl.DateTimeFormat(lang === "pt" ? "pt-BR" : "en", {
                dateStyle: "long",
                timeZone: "America/Sao_Paulo",
              }).format(updatedAt),
            )}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
