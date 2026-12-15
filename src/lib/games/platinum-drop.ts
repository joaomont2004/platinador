/**
 * "Sua platina caiu": a pessoa tinha todas as conquistas que existiam e a
 * Steam adicionou novas (DLC/update) que ela ainda não tem.
 */

/** Conquista criada depois da importação do jogo = veio de DLC/update. */
export const NEW_AFTER_MS = 60 * 60 * 1000;

export function isNewAchievement(
  achievementCreatedAt: Date,
  gameCreatedAt: Date,
): boolean {
  return (
    achievementCreatedAt.getTime() - gameCreatedAt.getTime() > NEW_AFTER_MS
  );
}

/** Ids das conquistas novas que faltam, ou [] se a platina não caiu. */
export function lostPlatinum(
  allIds: number[],
  newIds: number[],
  unlocked: Set<number>,
): number[] {
  const fresh = new Set(newIds);
  const old = allIds.filter((id) => !fresh.has(id));
  if (old.length === 0 || !old.every((id) => unlocked.has(id))) return [];
  return newIds.filter((id) => !unlocked.has(id));
}
