import "server-only";
import {
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  max,
  sql,
} from "drizzle-orm";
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

/**
 * "Platinas que caíram": jogos com guia em que a pessoa tem todas as
 * conquistas antigas, mas faltam conquistas que chegaram depois da
 * importação (DLC/update). Mesma regra de lib/games/platinum-drop.ts.
 */
export async function getLostPlatinums(userId: string) {
  const isNew = sql`${achievements.createdAt} > ${games.createdAt} + interval '1 hour'`;
  const has = sql`${userAchievements.userId} is not null`;
  return db
    .select({
      appId: games.appId,
      slug: games.slug,
      nameEn: games.nameEn,
      namePt: games.namePt,
      missing: sql<number>`count(*) filter (where ${isNew} and not ${has})::int`,
    })
    .from(achievements)
    .innerJoin(games, eq(games.appId, achievements.appId))
    .leftJoin(
      userAchievements,
      and(
        eq(userAchievements.achievementId, achievements.id),
        eq(userAchievements.userId, userId),
      ),
    )
    .where(and(eq(games.status, "published"), isNull(achievements.removedAt)))
    .groupBy(games.appId)
    .having(
      sql`count(*) filter (where not ${isNew}) > 0
        and count(*) filter (where not ${isNew} and not ${has}) = 0
        and count(*) filter (where ${isNew} and not ${has}) > 0`,
    );
}

/** Últimas conquistas desbloqueadas nos jogos com guia publicado. */
export async function getRecentUnlocks(userId: string, limit = 5) {
  return db
    .select({
      achievementId: achievements.id,
      nameEn: achievements.nameEn,
      namePt: achievements.namePt,
      iconUrl: achievements.iconUrl,
      unlockedAt: userAchievements.unlockedAt,
      slug: games.slug,
      gameEn: games.nameEn,
      gamePt: games.namePt,
    })
    .from(userAchievements)
    .innerJoin(
      achievements,
      eq(achievements.id, userAchievements.achievementId),
    )
    .innerJoin(games, eq(games.appId, achievements.appId))
    .where(
      and(
        eq(userAchievements.userId, userId),
        eq(games.status, "published"),
        isNotNull(userAchievements.unlockedAt),
      ),
    )
    .orderBy(desc(userAchievements.unlockedAt))
    .limit(limit);
}
