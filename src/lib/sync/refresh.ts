import "server-only";
import { after } from "next/server";
import { syncUserLibrary } from "./library";

/** Depois de quanto tempo o progresso é atualizado sozinho ao abrir o site. */
export const STALE_AFTER_MS = 6 * 60 * 60 * 1000;

export function isStale(syncedAt: Date | null, now = new Date()): boolean {
  return !!syncedAt && now.getTime() - syncedAt.getTime() > STALE_AFTER_MS;
}

/**
 * Se o último sync é antigo, atualiza com a Steam depois de responder
 * (não atrasa a página). O cooldown do sync evita chamadas repetidas.
 * Devolve true quando agendou.
 */
export function refreshIfStale(userId: string, syncedAt: Date | null) {
  if (!isStale(syncedAt)) return false;
  after(() =>
    syncUserLibrary(userId).catch((err: unknown) =>
      console.error("[sync] falhou ao atualizar sozinho", err),
    ),
  );
  return true;
}
