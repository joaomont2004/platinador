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
