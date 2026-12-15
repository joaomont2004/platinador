"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { easiestLocked } from "@/lib/games/stats";
import { loadProgress } from "./progress-store";

export type AchievementItem = {
  id: number;
  name: string;
  description: string | null;
  /** Texto puro (busca) e versão renderizada em Markdown no servidor. */
  tipText: string | null;
  tip: ReactNode;
  hidden: boolean;
  iconUrl: string | null;
  globalPercent: number | null;
  tags: string[];
  /** Página própria da conquista (só as que têm dica completa). */
  pageHref?: string | null;
  /** Chegou depois da importação (DLC/update). */
  isNew?: boolean;
};

type Labels = {
  search: string;
  allTags: string;
  noResults: string;
  spoiler: string;
  globalPercent: string;
  hidden: string;
  unlocked: string;
  hideUnlocked: string;
  nextEasiest: string;
  nextHint: string;
  sortCommon: string;
  pageLink: string;
  newBadge: string;
  tags: Record<string, string>;
};

function normalize(s: string) {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Lista com filtro por tag, busca e spoiler oculto para conquistas secretas. */
export function AchievementList({
  appId,
  items,
  labels,
}: {
  appId: number;
  items: AchievementItem[];
  labels: Labels;
}) {
  // Desbloqueadas na Steam (último sync) aparecem marcadas.
  const [unlocked, setUnlocked] = useState<Set<number>>(new Set());
  const [hideUnlocked, setHideUnlocked] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [sortCommon, setSortCommon] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadProgress(appId).then((d) => {
      if (!cancelled && d.loggedIn) {
        setLoggedIn(true);
        setUnlocked(new Set(d.unlocked));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [appId]);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  const usedTags = useMemo(
    () =>
      Object.keys(labels.tags).filter((t) =>
        items.some((i) => i.tags.includes(t)),
      ),
    [items, labels.tags],
  );

  const visible = useMemo(() => {
    const q = normalize(query.trim());
    const list = sortCommon
      ? [...items].sort(
          (a, b) => (b.globalPercent ?? -1) - (a.globalPercent ?? -1),
        )
      : items;
    return list.filter((i) => {
      if (tag && !i.tags.includes(tag)) return false;
      if (hideUnlocked && unlocked.has(i.id)) return false;
      if (!q) return true;
      // Secretas não revelam o texto na busca.
      const text =
        i.hidden && !revealed.has(i.id)
          ? i.name
          : `${i.name} ${i.description ?? ""} ${i.tipText ?? ""}`;
      return normalize(text).includes(q);
    });
  }, [items, query, tag, revealed, hideUnlocked, unlocked, sortCommon]);

  const next = useMemo(
    () =>
      loggedIn && unlocked.size < items.length
        ? easiestLocked(items, unlocked, 3)
        : [],
    [loggedIn, items, unlocked],
  );

  return (
    <div>
      {next.length > 0 && (
        <div className="bg-card mb-4 rounded-lg border p-4">
          <p className="font-semibold">{labels.nextEasiest}</p>
          <p className="text-muted-foreground text-xs">{labels.nextHint}</p>
          <ol className="mt-3 space-y-2">
            {next.map((a) => (
              <li key={a.id}>
                <a
                  href={`#conquista-${a.id}`}
                  onClick={() => setRevealed((r) => new Set(r).add(a.id))}
                  className="hover:bg-muted flex items-center gap-3 rounded-md p-1 text-sm"
                >
                  {a.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
                    <img
                      src={a.iconUrl}
                      alt=""
                      width={32}
                      height={32}
                      loading="lazy"
                      className={cn(
                        "bg-muted size-8 rounded object-cover",
                        a.hidden && !revealed.has(a.id) && "blur-sm",
                      )}
                    />
                  ) : (
                    <span className="bg-muted size-8 rounded" />
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    {a.hidden && !revealed.has(a.id) ? labels.spoiler : a.name}
                  </span>
                  {a.globalPercent !== null && (
                    <span className="text-muted-foreground tabular-nums">
                      {a.globalPercent.toFixed(1)}%
                    </span>
                  )}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="achievement-search">
          {labels.search}
        </label>
        <input
          id="achievement-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={labels.search}
          className="border-input bg-background focus-visible:ring-ring/50 h-9 w-full rounded-lg border px-3 text-sm outline-none focus-visible:ring-3 sm:max-w-xs"
        />
        {usedTags.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Tags">
            {[null, ...usedTags].map((t) => (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={tag === t}
                onClick={() => setTag(t)}
                className={cn(
                  "focus-visible:ring-ring/50 rounded-full border px-3 py-1 text-xs outline-none focus-visible:ring-3",
                  tag === t
                    ? "bg-primary text-primary-foreground border-transparent"
                    : "hover:bg-muted",
                )}
              >
                {t ? labels.tags[t] : labels.allTags}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={sortCommon}
            onChange={(e) => setSortCommon(e.target.checked)}
            className="size-4"
          />
          {labels.sortCommon}
        </label>
        {unlocked.size > 0 && (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={hideUnlocked}
              onChange={(e) => setHideUnlocked(e.target.checked)}
              className="size-4"
            />
            {labels.hideUnlocked} ({unlocked.size}/{items.length})
          </label>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="text-muted-foreground mt-6 text-sm">{labels.noResults}</p>
      ) : (
        <ul className="mt-4 divide-y rounded-lg border">
          {visible.map((a) => {
            const done = unlocked.has(a.id);
            // Já desbloqueada: não é mais spoiler para quem a tem.
            const secret = a.hidden && !revealed.has(a.id) && !done;
            return (
              <li
                key={a.id}
                id={`conquista-${a.id}`}
                className={cn(
                  "flex scroll-mt-4 gap-3 p-3",
                  done && "bg-emerald-500/5",
                )}
              >
                {a.iconUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- ícone da CDN da Steam
                  <img
                    src={a.iconUrl}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                    className={cn(
                      "bg-muted size-12 shrink-0 rounded object-cover",
                      secret && "blur-sm",
                    )}
                  />
                ) : (
                  <span className="bg-muted size-12 shrink-0 rounded" />
                )}
                <div className="min-w-0 flex-1">
                  {secret ? (
                    <button
                      type="button"
                      onClick={() => setRevealed((s) => new Set(s).add(a.id))}
                      className="text-muted-foreground focus-visible:ring-ring/50 rounded text-left text-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3"
                    >
                      {labels.spoiler}
                    </button>
                  ) : (
                    <>
                      <p className="font-medium">
                        {a.name}
                        {a.isNew && (
                          <span className="ml-2 rounded bg-amber-500/15 px-1.5 py-0.5 text-xs font-normal text-amber-900 dark:text-amber-200">
                            {labels.newBadge}
                          </span>
                        )}
                        {done && (
                          <span className="ml-2 rounded bg-emerald-500/15 px-1.5 py-0.5 text-xs font-normal text-emerald-800 dark:text-emerald-200">
                            ✓ {labels.unlocked}
                          </span>
                        )}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        {a.description ?? labels.hidden}
                      </p>
                      {a.tip && <div className="mt-2 text-sm">{a.tip}</div>}
                      {a.pageHref && (
                        <a
                          href={a.pageHref}
                          className="text-primary mt-1 inline-block text-sm underline-offset-4 hover:underline"
                        >
                          {labels.pageLink} →
                        </a>
                      )}
                      {a.tags.length > 0 && (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {a.tags.map((t) => (
                            <li
                              key={t}
                              className="bg-muted rounded px-1.5 py-0.5 text-xs"
                            >
                              {labels.tags[t] ?? t}
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  )}
                </div>
                {a.globalPercent !== null && (
                  <span className="text-muted-foreground shrink-0 text-right text-sm tabular-nums">
                    {a.globalPercent.toFixed(1)}%
                    <span className="sr-only"> {labels.globalPercent}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
