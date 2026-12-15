"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TrophyMark } from "@/components/layout/trophy-mark";
import { ShareButtons } from "@/components/share-buttons";
import { loadProgress } from "./progress-store";

/**
 * Progresso do usuário logado no jogo (último sync com a Steam) e botões de
 * compartilhar. Com 100% vira o selo "Platinado", que compartilha a platina.
 */
export function GuideProgress({
  appId,
  achievementIds,
  path,
  profileHref,
  labels,
}: {
  appId: number;
  achievementIds: number[];
  path: string;
  profileHref: string;
  /** Só textos prontos: funções não passam para Client Components. */
  labels: {
    label: string;
    platinumTitle: string;
    platinumText: string;
    shareText: string;
    /** Texto ao compartilhar o guia sem platina. */
    guideShareText: string;
    sync: string;
    share: React.ComponentProps<typeof ShareButtons>["labels"];
  };
}) {
  const [unlocked, setUnlocked] = useState<number | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadProgress(appId).then((d) => {
      if (cancelled || !d.loggedIn) return;
      const mine = new Set(d.unlocked);
      setUnlocked(achievementIds.filter((id) => mine.has(id)).length);
    });
    return () => {
      cancelled = true;
    };
  }, [appId, achievementIds]);

  const share = (
    <ShareButtons
      className="mt-4"
      path={path}
      text={labels.guideShareText}
      labels={labels.share}
    />
  );
  if (unlocked === null || achievementIds.length === 0) return share;
  const total = achievementIds.length;
  const pct = Math.round((unlocked / total) * 100);
  const t = labels;
  const label = t.label
    .replace("{u}", String(unlocked))
    .replace("{t}", String(total));

  if (unlocked === total) {
    return (
      <div className="border-primary/50 bg-primary/10 mt-4 rounded-lg border p-4">
        <p className="text-primary flex items-center gap-2 text-lg font-semibold">
          <TrophyMark className="size-6" />
          {t.platinumTitle}
        </p>
        <p className="mt-1 text-sm">{t.platinumText}</p>
        <ShareButtons
          className="mt-3"
          path={path}
          text={t.shareText}
          labels={labels.share}
        />
      </div>
    );
  }

  return (
    <>
      <div className="mt-4 max-w-md">
        <div
          className="bg-muted h-2 overflow-hidden rounded-full"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={unlocked}
          aria-label={label}
        >
          <div className="bg-primary h-full" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-muted-foreground mt-1 flex justify-between text-xs">
          <span className="tabular-nums">
            {label} · {pct}%
          </span>
          <Link href={profileHref} className="hover:underline">
            {t.sync}
          </Link>
        </p>
      </div>
      {share}
    </>
  );
}
