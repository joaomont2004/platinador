"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TrophyMark } from "@/components/layout/trophy-mark";
import { ShareButtons } from "@/components/share-buttons";
import { lostPlatinum } from "@/lib/games/platinum-drop";
import { loadProgress } from "./progress-store";

/**
 * Progresso do usuário logado no jogo (último sync com a Steam) e botões de
 * compartilhar. Com 100% vira o selo "Platinado", que compartilha a platina.
 */
export function GuideProgress({
  appId,
  achievementIds,
  newAchievementIds = [],
  path,
  profileHref,
  labels,
}: {
  appId: number;
  achievementIds: number[];
  /** Conquistas que chegaram depois da importação (DLC/update). */
  newAchievementIds?: number[];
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
    lostTitle: string;
    /** "{n}" vira a quantidade de conquistas novas que faltam. */
    lostText: string;
    lostTextOne: string;
    lostSee: string;
    /** Chamada para visitantes: entrar e ver o checklist marcado sozinho. */
    guestTitle: string;
    guestText: string;
    signIn: string;
    share: React.ComponentProps<typeof ShareButtons>["labels"];
  };
}) {
  const [unlocked, setUnlocked] = useState<number | null>(null);
  const [guest, setGuest] = useState(false);
  const [lost, setLost] = useState<number[]>([]);
  useEffect(() => {
    let cancelled = false;
    loadProgress(appId).then((d) => {
      if (cancelled) return;
      if (!d.loggedIn) {
        setGuest(true);
        return;
      }
      const mine = new Set(d.unlocked);
      setUnlocked(achievementIds.filter((id) => mine.has(id)).length);
      setLost(lostPlatinum(achievementIds, newAchievementIds, mine));
    });
    return () => {
      cancelled = true;
    };
  }, [appId, achievementIds, newAchievementIds]);

  const share = (
    <ShareButtons
      className="mt-4"
      path={path}
      text={labels.guideShareText}
      labels={labels.share}
    />
  );
  if (guest && achievementIds.length > 0) {
    return (
      <>
        <div className="border-primary/40 bg-primary/5 mt-4 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{labels.guestTitle}</p>
            <p className="text-muted-foreground mt-1 text-sm">
              {labels.guestText}
            </p>
          </div>
          {/* Link comum (não <Link>): a rota redireciona para a Steam. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/auth/steam"
            rel="nofollow"
            className="bg-primary text-primary-foreground hover:bg-primary/80 inline-flex h-9 shrink-0 items-center rounded-lg px-4 text-sm font-medium"
          >
            {labels.signIn}
          </a>
        </div>
        {share}
      </>
    );
  }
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

  const lostCard = lost.length > 0 && (
    <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4">
      <p className="flex items-center gap-2 font-semibold">
        <TrophyMark className="size-5" />
        {t.lostTitle}
      </p>
      <p className="mt-1 text-sm">
        {lost.length === 1
          ? t.lostTextOne
          : t.lostText.replace("{n}", String(lost.length))}
      </p>
      <a
        href={`#conquista-${lost[0]}`}
        className="mt-2 inline-block text-sm underline-offset-4 hover:underline"
      >
        {t.lostSee}
      </a>
    </div>
  );

  return (
    <>
      {lostCard}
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
