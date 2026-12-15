/** Contas do perfil a partir da biblioteca sincronizada (sem banco). */

type Entry = { unlocked: number | null; total: number | null };

/** "Platina de PC": todas as conquistas do jogo na Steam. */
export function isPlatinum(e: Entry): boolean {
  return !!e.total && e.total > 0 && e.unlocked === e.total;
}

export function summarizeLibrary(list: readonly Entry[]) {
  let platinums = 0;
  let inProgress = 0;
  let pctSum = 0;
  let started = 0;
  for (const e of list) {
    if (!e.total || e.unlocked === null) continue;
    if (e.unlocked > 0) {
      started++;
      pctSum += e.unlocked / e.total;
    }
    if (isPlatinum(e)) platinums++;
    else if (e.unlocked > 0) inProgress++;
  }
  return {
    platinums,
    inProgress,
    /** Média de conclusão (0–100) entre jogos com ao menos 1 conquista. */
    avgPct: started ? Math.round((pctSum / started) * 100) : null,
  };
}

type NextEntry = Entry & {
  guideSlug: string | null;
  guideHours: number | null;
};

/**
 * "O que platinar a seguir": jogos ainda não 100%. Com guia entram todos,
 * ordenados pelas horas estimadas que faltam (horas do guia × % restante);
 * sem guia só os quase lá (75%+), depois dos com guia.
 */
export function pickNext<T extends NextEntry>(list: readonly T[], n = 5) {
  const scored = list
    .filter((e) => e.total && e.unlocked !== null && !isPlatinum(e))
    .map((e) => {
      const pct = (e.unlocked ?? 0) / (e.total ?? 1);
      const hoursLeft =
        e.guideHours !== null
          ? Math.max(1, Math.round(e.guideHours * (1 - pct)))
          : null;
      return {
        ...e,
        pct: Math.round(pct * 100),
        left: (e.total ?? 0) - (e.unlocked ?? 0),
        hoursLeft,
      };
    })
    .filter((e) => e.guideSlug || e.pct >= 75);
  const guided = scored
    .filter((e) => e.guideSlug)
    .sort(
      (a, b) =>
        (a.hoursLeft ?? Infinity) - (b.hoursLeft ?? Infinity) || b.pct - a.pct,
    );
  const almost = scored
    .filter((e) => !e.guideSlug)
    .sort((a, b) => b.pct - a.pct || a.left - b.left);
  return [...guided, ...almost].slice(0, n);
}
