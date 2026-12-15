/**
 * Conquistas perdíveis citadas numa etapa do roadmap. Os guias marcam
 * nomes de conquista em negrito (**Nome**), então casamos só os trechos em
 * negrito: evita falso positivo com palavras comuns.
 */
function norm(s: string) {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[“”"'’]/g, "")
    .toLowerCase()
    .trim();
}

export function boldSpans(md: string): string[] {
  return [...md.matchAll(/\*\*([^*\n]+?)\*\*/g)].map((m) => norm(m[1]));
}

export function missablesInStep<
  T extends { nameEn: string; namePt: string | null; missable: boolean },
>(body: string, achievements: T[]): T[] {
  const spans = new Set(boldSpans(body));
  if (spans.size === 0) return [];
  return achievements.filter(
    (a) =>
      a.missable &&
      (spans.has(norm(a.nameEn)) || (a.namePt && spans.has(norm(a.namePt)))),
  );
}

/** Conquistas (de qualquer tag) citadas em negrito numa etapa. */
export function achievementsInStep<
  T extends { nameEn: string; namePt: string | null },
>(body: string, achievements: T[]): T[] {
  const spans = new Set(boldSpans(body));
  if (spans.size === 0) return [];
  return achievements.filter(
    (a) => spans.has(norm(a.nameEn)) || (a.namePt && spans.has(norm(a.namePt))),
  );
}
