import "server-only";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { sessions, users, type User } from "@/db/schema";
import { env } from "@/env";
import {
  SESSION_COOKIE,
  SESSION_RENEW_BEFORE_MS,
  SESSION_TTL_MS,
  sessionCookieOptions,
} from "./cookie-config";
import {
  hashToken,
  newSessionToken,
  signToken,
  verifySignedToken,
} from "./token";

/** Cria uma sessão nova (ID novo a cada login) e grava o cookie. */
export async function createSession(userId: string, userAgent: string | null) {
  const token = newSessionToken();
  await db.insert(sessions).values({
    id: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    userAgent: userAgent?.slice(0, 300) ?? null,
  });
  // Faxina das sessões vencidas deste usuário.
  await db
    .delete(sessions)
    .where(
      and(eq(sessions.userId, userId), lt(sessions.expiresAt, new Date())),
    );
  (await cookies()).set(
    SESSION_COOKIE,
    signToken(token, env().SESSION_SECRET),
    sessionCookieOptions,
  );
}

/** Hash da sessão atual (id no banco), ou null. */
export async function currentSessionId(): Promise<string | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  const token = verifySignedToken(raw, env().SESSION_SECRET);
  return token ? hashToken(token) : null;
}

export type SessionUser = Pick<User, "id" | "name" | "avatarUrl" | "role"> & {
  steamId: string;
};

/**
 * Lê o usuário da sessão atual. Renova a expiração no banco (janela
 * deslizante de 30 dias); o cookie é renovado pelo proxy.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const id = await currentSessionId();
  if (!id) return null;
  const now = new Date();
  const [row] = await db
    .select({
      expiresAt: sessions.expiresAt,
      id: users.id,
      name: users.name,
      avatarUrl: users.avatarUrl,
      role: users.role,
      steamId: users.steamId,
    })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, id), gt(sessions.expiresAt, now)))
    .limit(1);
  if (!row) return null;

  if (row.expiresAt.getTime() - now.getTime() < SESSION_RENEW_BEFORE_MS) {
    await db
      .update(sessions)
      .set({ expiresAt: new Date(now.getTime() + SESSION_TTL_MS) })
      .where(eq(sessions.id, id));
  }
  return {
    id: row.id,
    name: row.name,
    avatarUrl: row.avatarUrl,
    role: row.role,
    steamId: row.steamId.toString(),
  };
}

/** Logout: apaga a sessão atual no banco e o cookie. */
export async function deleteCurrentSession() {
  const id = await currentSessionId();
  if (id) await db.delete(sessions).where(eq(sessions.id, id));
  (await cookies()).delete(SESSION_COOKIE);
}

/** "Sair de todas as sessões". */
export async function deleteAllSessions(userId: string) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
  (await cookies()).delete(SESSION_COOKIE);
}
