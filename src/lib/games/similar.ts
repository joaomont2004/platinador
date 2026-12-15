/**
 * "Jogos parecidos" para links internos: gêneros da loja em comum pesam
 * mais; dificuldade e tempo de platina parecidos desempatam.
 */
export type SimilarCandidate = {
  appId: number;
  genres: string[];
  difficulty: number | null;
  hours: number | null;
};

// Gêneros genéricos demais para dizer que dois jogos são parecidos:
// Ação, Aventura, Indie, Free to Play. RPG, Estratégia etc. pesam mais.
const WEAK = new Set(["1", "25", "23", "37"]);

export function similarity(a: SimilarCandidate, b: SimilarCandidate): number {
  let score = 0;
  for (const g of a.genres) {
    if (b.genres.includes(g)) score += WEAK.has(g) ? 1 : 3;
  }
  if (a.difficulty !== null && b.difficulty !== null) {
    score += Math.max(0, 3 - Math.abs(a.difficulty - b.difficulty));
  }
  if (a.hours !== null && b.hours !== null && a.hours > 0 && b.hours > 0) {
    const ratio = Math.max(a.hours, b.hours) / Math.min(a.hours, b.hours);
    score += ratio <= 1.5 ? 2 : ratio <= 3 ? 1 : 0;
  }
  return score;
}

export function similarGames<T extends SimilarCandidate>(
  target: SimilarCandidate,
  all: T[],
  n = 4,
): T[] {
  return all
    .filter((g) => g.appId !== target.appId)
    .map((g) => ({ g, s: similarity(target, g) }))
    .filter((x) => x.s > 0)
    .sort((x, y) => y.s - x.s || x.g.appId - y.g.appId)
    .slice(0, n)
    .map((x) => x.g);
}
