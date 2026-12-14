/** Checklist de qualidade exigido antes de publicar um guia. */
export type QualityInput = {
  difficulty: number | null;
  hours: number | null;
  playthroughs: number | null;
  summaryPt: string | null;
  summaryEn: string | null;
  steps: number;
  sources: number;
  achievements: { tipPt: string | null; tipEn: string | null }[];
};

export type QualityCheck = { label: string; ok: boolean; detail?: string };

export function qualityChecks(g: QualityInput): QualityCheck[] {
  const missingPt = g.achievements.filter((a) => !a.tipPt?.trim()).length;
  const missingEn = g.achievements.filter((a) => !a.tipEn?.trim()).length;
  return [
    {
      label: "Resumo preenchido (dificuldade, horas, zeradas)",
      ok: !!g.difficulty && !!g.hours && !!g.playthroughs,
    },
    {
      label: "Resumo em PT e EN",
      ok: !!g.summaryPt?.trim() && !!g.summaryEn?.trim(),
    },
    { label: "Roadmap com pelo menos 2 etapas", ok: g.steps >= 2 },
    { label: "Seção de fontes preenchida", ok: g.sources >= 1 },
    {
      label: "Todas as conquistas explicadas em PT",
      ok: missingPt === 0,
      detail: missingPt ? `faltam ${missingPt}` : undefined,
    },
    {
      label: "Todas as conquistas explicadas em EN",
      ok: missingEn === 0,
      detail: missingEn ? `faltam ${missingEn}` : undefined,
    },
  ];
}

export const canPublish = (checks: QualityCheck[]) => checks.every((c) => c.ok);

/** Sugestão de dificuldade pela % global (só sugestão para o editor). */
export function suggestDifficulty(percent: number | null): string | null {
  if (percent === null) return null;
  if (percent < 2) return "muito rara";
  if (percent < 10) return "rara";
  if (percent < 30) return "incomum";
  return "comum";
}
