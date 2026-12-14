import "server-only";
import { lt } from "drizzle-orm";
import { db } from "@/db";
import { openidNonces } from "@/db/schema";

const NONCE_TTL_MS = 10 * 60 * 1000;

/**
 * Registra o nonce do OpenID. Devolve false se ele já tinha sido usado.
 * Guardado no Postgres por enquanto; a Fase 2 (Upstash) pode trocar por
 * `SET nonce 1 NX EX 600` sem mudar quem chama.
 */
export async function consumeNonce(nonce: string): Promise<boolean> {
  const now = new Date();
  // Limpeza barata das entradas vencidas.
  await db.delete(openidNonces).where(lt(openidNonces.expiresAt, now));
  const inserted = await db
    .insert(openidNonces)
    .values({ nonce, expiresAt: new Date(now.getTime() + NONCE_TTL_MS) })
    .onConflictDoNothing()
    .returning({ nonce: openidNonces.nonce });
  return inserted.length === 1;
}
