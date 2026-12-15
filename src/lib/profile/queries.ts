import "server-only";
import { and, desc, eq, inArray, max } from "drizzle-orm";
import { db } from "@/db";
import {
  achievements,
  games,
  userAchievements,
  userGames,
  users,
} from "@/db/schema";
import { isPlatinum } from "./stats";

/** Biblioteca do usuário com o slug do guia publicado, se houver. */
export async function getLibrary(userId: string, limit = 500) {
  return db
    .select({
      appId: userGames.appId,
      name: userGames.name,
      playtimeMinutes: userGames.playtimeMinutes,
      iconHash: userGames.iconHash,
      unlocked: userGames.unlocked,
      total: userGames.total,
      guideSlug: games.slug,
      guideHours: games.hours,
      guideDifficulty: games.difficulty,
    })
    .from(userGames)
    .leftJoin(
      games,
      and(eq(games.appId, userGames.appId), eq(games.status, "published")),
    )
    .where(eq(userGames.userId, userId))
    .orderBy(desc(userGames.playtimeMinutes))
    .limit(limit);
}

export type LibraryEntry = Awaited<ReturnType<typeof getLibrary>>[number];

export async function getProfileState(userId: string) {
  const [row] = await db
    .select({
      steamSyncedAt: users.steamSyncedAt,
      steamProfilePrivate: users.steamProfilePrivate,
      publicProfile: users.publicProfile,
      handle: users.handle,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row;
}

export async function getPublicUser(handle: string) {
  const [row] = await db
    .select({
      id: users.id,
      name: users.name,
      avatarUrl: users.avatarUrl,
      handle: users.handle,
    })
    .from(users)
    .where(and(eq(users.handle, handle), eq(users.publicProfile, true)))
    .limit(1);
  return row ?? null;
}

/**
 * Data da última conquista de cada jogo (= data da platina quando está 100%).
 * Só existe para jogos com guia, que são os que guardamos conquista a conquista.
 */
export async function lastUnlockByApp(userId: string, appIds: number[]) {
  if (!appIds.length) return new Map<number, Date>();
  const rows = await db
    .select({ appId: achievements.appId, at: max(userAchievements.unlockedAt) })
    .from(userAchievements)
    .innerJoin(
      achievements,
      eq(achievements.id, userAchievements.achievementId),
    )
    .where(
      and(
        eq(userAchievements.userId, userId),
        inArray(achievements.appId, appIds),
      ),
    )
    .groupBy(achievements.appId);
  return new Map(rows.filter((r) => r.at).map((r) => [r.appId, r.at as Date]));
}

/** Platinas do usuário (mais recentes primeiro quando há data). */
export async function getPlatinums(library: LibraryEntry[], userId: string) {
  const plats = library.filter(isPlatinum);
  const dates = await lastUnlockByApp(
    userId,
    plats.filter((p) => p.guideSlug).map((p) => p.appId),
  );
  return plats
    .map((p) => ({ ...p, platinumAt: dates.get(p.appId) ?? null }))
    .sort(
      (a, b) =>
        (b.platinumAt?.getTime() ?? 0) - (a.platinumAt?.getTime() ?? 0) ||
        b.playtimeMinutes - a.playtimeMinutes,
    );
}

export type PlatinumEntry = Awaited<ReturnType<typeof getPlatinums>>[number];
