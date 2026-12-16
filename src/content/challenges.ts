/**
 * Desafio do mês: um jogo publicado por mês. O dono escolhe aqui adicionando
 * uma linha "AAAA-MM": "slug-do-jogo" (o slug da URL /jogo/<slug>), ex.:
 *   "2027-01": "hollow-knight",
 * Meses sem escolha (ou com jogo não publicado) usam a escolha automática,
 * que muda quando novos guias são publicados: fixe os meses com antecedência.
 */
export const MANUAL_CHALLENGES: Record<string, string> = {
  // Fixados para o desafio não mudar quando novos guias forem publicados.
  "2026-12": "a-short-hike",
  "2027-01": "portal",
  "2027-02": "katana-zero",
  "2027-03": "stray",
};

export const CHALLENGE_TZ = "America/Sao_Paulo";
/** Primeiro mês com desafio (selos). */
export const FIRST_CHALLENGE_MONTH = "2026-12";
/** Limite de horas para a escolha automática. */
export const AUTO_MAX_HOURS = 40;

export type ChallengeGame = {
  appId: number;
  slug: string;
  hours: number | null;
};

/** "AAAA-MM" no fuso de São Paulo. */
export function monthKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CHALLENGE_TZ,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return `${get("year")}-${get("month")}`;
}

/** Lista "AAAA-MM" de `from` até `to`, inclusive (vazia se from > to). */
export function monthRange(from: string, to: string): string[] {
  const out: string[] = [];
  let [y, m] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  while (y * 12 + m <= ty * 12 + tm) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
}

/** Jogo do desafio do mês: escolha manual (se publicada) ou automática. */
export function challengeFor<T extends ChallengeGame>(
  month: string,
  published: readonly T[],
  manual: Record<string, string> = MANUAL_CHALLENGES,
): T | null {
  if (!published.length) return null;
  const slug = manual[month];
  const chosen = slug && published.find((g) => g.slug === slug);
  if (chosen) return chosen;
  const short = published.filter(
    (g) => g.hours !== null && g.hours <= AUTO_MAX_HOURS,
  );
  const pool = [...(short.length ? short : published)].sort(
    (a, b) => a.appId - b.appId,
  );
  const [y, m] = month.split("-").map(Number);
  return pool[(y * 12 + m) % pool.length];
}

/** A platina saiu dentro do mês do desafio (fuso de São Paulo)? */
export function isOnTime(platinumAt: Date | null, month: string): boolean {
  return !!platinumAt && monthKey(platinumAt) === month;
}
