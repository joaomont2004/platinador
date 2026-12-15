import "server-only";
import {
  and,
  asc,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  max,
  sql,
} from "drizzle-orm";
import { db } from "@/db";
import { achievements, userAchievements, userGames, users } from "@/db/schema";
import {
  challengeFor,
  FIRST_CHALLENGE_MONTH,
  isOnTime,
  monthKey,
  monthRange,
} from "@/content/challenges";
import { getPublishedGames } from "@/lib/games/queries";
import { lastUnlockByApp } from "@/lib/profile/queries";

/** Só perfis públicos com handle: nunca expomos mais que isso. */
const publicUser = and(eq(users.publicProfile, true), isNotNull(users.handle));
const isPlat = and(
  gt(userGames.total, 0),
  sql`${userGames.unlocked} = ${userGames.total}`,
);

/** Ranking geral: nº de platinas de PC (biblioteca sincronizada). */
export async function getPlatinumRanking(limit = 50) {
  const platinums = sql<number>`count(*) filter (where ${userGames.total} > 0 and ${userGames.unlocked} = ${userGames.total})::int`;
  const rows = await db
    .select({
      name: users.name,
      handle: users.handle,
      avatarUrl: users.avatarUrl,
      platinums,
    })
    .from(users)
    .innerJoin(userGames, eq(userGames.userId, users.id))
    .where(publicUser)
    .groupBy(users.id)
    .having(sql`${platinums} >= 1`)
    .orderBy(desc(platinums), asc(users.name))
    .limit(limit);
  return rows.map((r) => ({ ...r, handle: r.handle! }));
}

/** Quadro do desafio: quem platinou o jogo, no prazo primeiro. */
export async function getChallengeBoard(appId: number, month: string) {
  const lastAt = db
    .select({
      userId: userAchievements.userId,
      at: max(userAchievements.unlockedAt).as("at"),
    })
    .from(userAchievements)
    .innerJoin(
      achievements,
      eq(achievements.id, userAchievements.achievementId),
    )
    .where(eq(achievements.appId, appId))
    .groupBy(userAchievements.userId)
    .as("last_at");
  const rows = await db
    .select({
      name: users.name,
      handle: users.handle,
      avatarUrl: users.avatarUrl,
      platinumAt: lastAt.at,
    })
    .from(userGames)
    .innerJoin(users, eq(users.id, userGames.userId))
    .leftJoin(lastAt, eq(lastAt.userId, users.id))
    .where(and(publicUser, eq(userGames.appId, appId), isPlat))
    .orderBy(asc(users.name));
  const list = rows.map((r) => ({
    ...r,
    handle: r.handle!,
    onTime: isOnTime(r.platinumAt, month),
  }));
  return [
    ...list
      .filter((r) => r.onTime)
      .sort((a, b) => a.platinumAt!.getTime() - b.platinumAt!.getTime()),
    ...list.filter((r) => !r.onTime),
  ];
}

/** Meses (AAAA-MM) cujo desafio o usuário platinou dentro do mês. */
export async function getChallengeBadges(userId: string) {
  const published = await getPublishedGames();
  const months = monthRange(FIRST_CHALLENGE_MONTH, monthKey(new Date()));
  const byMonth = months.flatMap((month) => {
    const g = challengeFor(month, published);
    return g ? [{ month, game: g }] : [];
  });
  if (!byMonth.length) return [];
  const appIds = [...new Set(byMonth.map((b) => b.game.appId))];
  const owned = await db
    .select({ appId: userGames.appId })
    .from(userGames)
    .where(
      and(
        eq(userGames.userId, userId),
        inArray(userGames.appId, appIds),
        isPlat,
      ),
    );
  const platIds = owned.map((o) => o.appId);
  const dates = await lastUnlockByApp(userId, platIds);
  return byMonth
    .filter((b) => isOnTime(dates.get(b.game.appId) ?? null, b.month))
    .map((b) => ({ month: b.month, game: b.game }));
}
