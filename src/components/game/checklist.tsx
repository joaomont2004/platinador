"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { loadProgress } from "./progress-store";
import { track } from "@/lib/analytics/events";

export type ChecklistItem = {
  id: number;
  name: string;
  location: string | null;
  missable: boolean;
  /** Nome da conquista à qual o item conta (agrupamento e barra). */
  group: string | null;
};

type Labels = {
  title: string;
  /** Modelos com {done}, {total} e {n}: funções não passam para o client. */
  progress: string;
  hideChecked: string;
  missable: string;
  guestNote: string;
  importOffer: string;
  importButton: string;
  dismiss: string;
  error: string;
  general: string;
};

type ServerState =
  | { status: "loading" }
  | { status: "guest" }
  | { status: "user"; csrf: string };

const fmt = (template: string, values: Record<string, number>) =>
  template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ""));

const storageKey = (appId: number) => `plt:progress:${appId}`;

function readLocal(appId: number): number[] {
  try {
    const raw = localStorage.getItem(storageKey(appId));
    const ids: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids)
      ? ids.filter((i): i is number => Number.isInteger(i))
      : [];
  } catch {
    return [];
  }
}

function writeLocal(appId: number, ids: Set<number>) {
  try {
    if (ids.size)
      localStorage.setItem(storageKey(appId), JSON.stringify([...ids]));
    else localStorage.removeItem(storageKey(appId));
  } catch {
    // modo privado/cheio: segue só em memória
  }
}

function ProgressBar({
  done,
  total,
  label,
}: {
  done: number;
  total: number;
  label: string;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        aria-label={label}
        className="bg-muted h-2 overflow-hidden rounded-full"
      >
        <div
          className="bg-primary h-full transition-[width]"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-muted-foreground mt-1 text-xs tabular-nums">
        {label} · {pct}%
      </p>
    </div>
  );
}

/**
 * Checklist com progresso: logado salva no servidor (otimista, com rollback),
 * visitante salva no localStorage e pode importar ao entrar.
 */
export function Checklist({
  appId,
  items,
  labels,
}: {
  appId: number;
  items: ChecklistItem[];
  labels: Labels;
}) {
  const [server, setServer] = useState<ServerState>({ status: "loading" });
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [pendingImport, setPendingImport] = useState<number[]>([]);
  const [hideChecked, setHideChecked] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local = readLocal(appId);
      const data = await loadProgress(appId);
      if (cancelled) return;
      if (data.loggedIn) {
        const mine = new Set(data.checked);
        setChecked(mine);
        setServer({ status: "user", csrf: data.csrf });
        const known = new Set(items.map((i) => i.id));
        setPendingImport(local.filter((id) => known.has(id) && !mine.has(id)));
        return;
      }
      if (cancelled) return;
      setChecked(new Set(local));
      setServer({ status: "guest" });
    })();
    return () => {
      cancelled = true;
    };
  }, [appId, items]);

  const toggle = useCallback(
    async (id: number) => {
      const next = !checked.has(id);
      const apply = (on: boolean) =>
        setChecked((prev) => {
          const s = new Set(prev);
          if (on) s.add(id);
          else s.delete(id);
          if (server.status === "guest") writeLocal(appId, s);
          return s;
        });
      apply(next); // otimista
      track({ name: "item_checked", params: { app_id: appId, checked: next } });
      setError(false);
      if (server.status !== "user") return;
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          credentials: "same-origin",
          headers: {
            "Content-Type": "application/json",
            "x-csrf-token": server.csrf,
          },
          body: JSON.stringify({ itemId: id, checked: next }),
        });
        if (!res.ok) throw new Error(String(res.status));
      } catch {
        apply(!next); // rollback
        setError(true);
      }
    },
    [appId, checked, server],
  );

  const doImport = useCallback(async () => {
    if (server.status !== "user") return;
    const ids = pendingImport;
    setChecked((prev) => new Set([...prev, ...ids]));
    setPendingImport([]);
    try {
      const res = await fetch("/api/progress/import", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": server.csrf,
        },
        body: JSON.stringify({ itemIds: ids }),
      });
      if (!res.ok) throw new Error(String(res.status));
      writeLocal(appId, new Set());
    } catch {
      setChecked((prev) => {
        const s = new Set(prev);
        ids.forEach((i) => s.delete(i));
        return s;
      });
      setPendingImport(ids);
      setError(true);
    }
  }, [appId, pendingImport, server]);

  const groups = useMemo(() => {
    const map = new Map<string, ChecklistItem[]>();
    for (const item of items) {
      const key = item.group ?? labels.general;
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map.entries()];
  }, [items, labels.general]);

  const done = items.filter((i) => checked.has(i.id)).length;
  const loading = server.status === "loading";

  return (
    <section aria-labelledby="checklist" className="mt-10">
      <h2 id="checklist" className="text-xl font-semibold">
        {labels.title}
      </h2>
      <div className="bg-background/95 sticky top-0 z-10 mt-3 py-2 backdrop-blur">
        <ProgressBar
          done={done}
          total={items.length}
          label={fmt(labels.progress, { done, total: items.length })}
        />
      </div>

      {/* Mostrada também enquanto carrega: quem chega do Google quase sempre
          é visitante, e assim o texto não empurra a lista depois. */}
      {(server.status === "guest" || loading) && (
        <p className="text-muted-foreground mt-3 text-sm">{labels.guestNote}</p>
      )}
      {pendingImport.length > 0 && (
        <div className="bg-muted mt-3 flex flex-wrap items-center gap-3 rounded-lg p-3 text-sm">
          <span className="flex-1">
            {fmt(labels.importOffer, { n: pendingImport.length })}
          </span>
          <button
            type="button"
            onClick={doImport}
            className="bg-primary text-primary-foreground rounded-md px-3 py-1"
          >
            {labels.importButton}
          </button>
          <button
            type="button"
            onClick={() => setPendingImport([])}
            className="rounded-md px-3 py-1 hover:underline"
          >
            {labels.dismiss}
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-destructive mt-3 text-sm">
          {labels.error}
        </p>
      )}

      <label className="mt-4 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={hideChecked}
          onChange={(e) => setHideChecked(e.target.checked)}
          className="size-4"
        />
        {labels.hideChecked}
      </label>

      <div className="mt-4 space-y-6" aria-busy={loading}>
        {groups.map(([group, list]) => {
          const groupDone = list.filter((i) => checked.has(i.id)).length;
          const shown = hideChecked
            ? list.filter((i) => !checked.has(i.id))
            : list;
          return (
            <div key={group}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-medium">{group}</h3>
                <span className="text-muted-foreground text-xs tabular-nums">
                  {groupDone}/{list.length}
                </span>
              </div>
              {shown.length > 0 && (
                <ul className="mt-2 divide-y rounded-lg border">
                  {shown.map((item) => {
                    const on = checked.has(item.id);
                    return (
                      <li key={item.id}>
                        <label className="hover:bg-muted/50 flex cursor-pointer items-start gap-3 p-3">
                          <input
                            type="checkbox"
                            checked={on}
                            disabled={loading}
                            onChange={() => toggle(item.id)}
                            className="accent-primary mt-0.5 size-5 shrink-0 sm:size-4"
                          />
                          <span className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "text-sm",
                                on && "text-muted-foreground line-through",
                              )}
                            >
                              {item.name}
                            </span>
                            {item.location && (
                              <span className="text-muted-foreground block text-xs">
                                {item.location}
                              </span>
                            )}
                          </span>
                          {item.missable && (
                            <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-xs text-amber-900 dark:text-amber-200">
                              {labels.missable}
                            </span>
                          )}
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
