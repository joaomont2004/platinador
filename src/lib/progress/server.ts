import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { achievements, items, userAchievements, userItems } from "@/db/schema";
import { appUrl, env } from "@/env";
import { getCurrentUser } from "@/lib/auth/dal";
import { currentSessionId } from "@/lib/auth/session";
import { checkCsrf } from "@/lib/security/csrf";
import { rateLimit } from "@/lib/security/rate-limit";
import type { ProgressDeps } from "./handlers";

export const progressDeps: ProgressDeps = {
  async getSession() {
    const [user, sessionId] = await Promise.all([
      getCurrentUser(),
      currentSessionId(),
    ]);
    return user && sessionId ? { userId: user.id, sessionId } : null;
  },
  checkCsrf: (headers, sessionId) =>
    checkCsrf(headers, {
      sessionId,
      secret: env().SESSION_SECRET,
      allowedOrigin: new URL(appUrl()).origin,
    }),
  rateLimit: (key) => rateLimit(key, 120, 60),
  async itemExists(ids) {
    if (!ids.length) return [];
    const rows = await db
      .select({ id: items.id })
      .from(items)
      .where(inArray(items.id, ids));
    return rows.map((r) => r.id);
  },
  async setChecked(userId, itemId, checked) {
    if (checked) {
      await db
        .insert(userItems)
        .values({ userId, itemId })
        .onConflictDoNothing();
    } else {
      await db
        .delete(userItems)
        .where(and(eq(userItems.userId, userId), eq(userItems.itemId, itemId)));
    }
  },
  async checkMany(userId, itemIds) {
    const rows = await db
      .insert(userItems)
      .values(itemIds.map((itemId) => ({ userId, itemId })))
      .onConflictDoNothing()
      .returning({ itemId: userItems.itemId });
    return rows.length;
  },
};

/** Ids marcados pelo usuário num jogo. */
export async function checkedItemIds(userId: string, appId: number) {
  const rows = await db
    .select({ id: userItems.itemId })
    .from(userItems)
    .innerJoin(items, eq(items.id, userItems.itemId))
    .where(and(eq(userItems.userId, userId), eq(items.appId, appId)));
  return rows.map((r) => r.id);
}

/** Conquistas do jogo já desbloqueadas na Steam (do último sync). */
export async function unlockedAchievementIds(userId: string, appId: number) {
  const rows = await db
    .select({ id: userAchievements.achievementId })
    .from(userAchievements)
    .innerJoin(
      achievements,
      eq(achievements.id, userAchievements.achievementId),
    )
    .where(
      and(eq(userAchievements.userId, userId), eq(achievements.appId, appId)),
    );
  return rows.map((r) => r.id);
}
