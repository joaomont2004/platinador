/**
 * Menor % global entre as conquistas: ninguém platina sem a mais rara, então
 * é um teto para a taxa de platina do jogo. null se a Steam não mandou %.
 */
export function rarestPercent(
  list: readonly { globalPercent: number | null }[],
): number | null {
  let min: number | null = null;
  for (const a of list) {
    if (a.globalPercent === null || Number.isNaN(a.globalPercent)) continue;
    if (min === null || a.globalPercent < min) min = a.globalPercent;
  }
  return min;
}

/** "2,1%" / "2.1%"; abaixo de 0,1 mostra "<0,1%". */
export function formatPercent(value: number, locale: "pt" | "en"): string {
  const fmt = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en", {
    maximumFractionDigits: 1,
    minimumFractionDigits: value < 10 ? 1 : 0,
  });
  if (value > 0 && value < 0.1) return `<${fmt.format(0.1)}%`;
  return `${fmt.format(value)}%`;
}

/**
 * Conquistas que faltam, das mais comuns para as mais raras: as "próximas
 * mais fáceis". Sem % da Steam vão para o fim.
 */
export function easiestLocked<
  T extends { id: number; globalPercent: number | null },
>(list: readonly T[], unlocked: ReadonlySet<number>, n: number): T[] {
  return list
    .filter((a) => !unlocked.has(a.id))
    .sort((a, b) => (b.globalPercent ?? -1) - (a.globalPercent ?? -1))
    .slice(0, n);
}
