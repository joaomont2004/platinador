import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  achievements,
  games,
  userAchievements,
  userGames,
  users,
} from "@/db/schema";
import { announcePlatinums } from "@/lib/discord/announce";
import { detectNewPlatinums } from "@/lib/discord/format";
import { steam } from "@/lib/steam";
import {
  PrivateProfileError,
  type PlayerAchievement,
} from "@/lib/steam/client";

export const SYNC_COOLDOWN_MS = 10 * 60 * 1000;
/** Jogos sem guia consultados por sync (os mais jogados). */
const EXTRA_GAMES = 30;
const CONCURRENCY = 4;

export type SyncResult =
  | { status: "ok"; games: number; withAchievements: number }
  | { status: "private" }
  | { status: "cooldown"; retryAt: Date };

async function mapLimit<T, R>(
  list: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
): Promise<R[]> {
  const out: R[] = new Array(list.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, list.length) }, async () => {
      while (next < list.length) {
        const i = next++;
        out[i] = await fn(list[i]);
      }
    }),
  );
  return out;
}

export function cooldownLeft(lastSync: Date | null, now = new Date()) {
  if (!lastSync) return 0;
  return Math.max(0, lastSync.getTime() + SYNC_COOLDOWN_MS - now.getTime());
}

/**
 * Puxa a biblioteca e as conquistas reais do usuário. Respeita o cooldown
 * de 10 min; marca perfil privado quando a Steam não entrega os dados.
 */
export async function syncUserLibrary(userId: string): Promise<SyncResult> {
  const [user] = await db
    .select({ steamId: users.steamId, syncedAt: users.steamSyncedAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) throw new Error("usuário não encontrado");
  const left = cooldownLeft(user.syncedAt);
  if (left > 0) {
    return { status: "cooldown", retryAt: new Date(Date.now() + left) };
  }
  // Reserva o cooldown antes de chamar a Steam (evita syncs em paralelo).
  const now = new Date();
  await db
    .update(users)
    .set({ steamSyncedAt: now })
    .where(eq(users.id, userId));

  const steamId = user.steamId.toString();
  const client = steam();
  try {
    const owned = await client.getOwnedGames(steamId);
    const ownedIds = owned.map((g) => g.appId);

    const guided = ownedIds.length
      ? await db
          .select({ appId: games.appId })
          .from(games)
          .where(inArray(games.appId, ownedIds))
      : [];
    const guidedIds = new Set(guided.map((g) => g.appId));
    const extra = owned
      .filter((g) => !guidedIds.has(g.appId) && g.playtimeMinutes > 0)
      .sort((a, b) => b.playtimeMinutes - a.playtimeMinutes)
      .slice(0, EXTRA_GAMES)
      .map((g) => g.appId);
    const toFetch = [...guidedIds, ...extra];

    const fetched = await mapLimit(toFetch, CONCURRENCY, async (appId) => ({
      appId,
      list: await client.getPlayerAchievements(steamId, appId),
    }));
    const byApp = new Map<number, PlayerAchievement[]>();
    for (const f of fetched) if (f.list) byApp.set(f.appId, f.list);

    // Conquistas dos jogos com guia → user_achievements
    const guidedFetched = [...guidedIds].filter((id) => byApp.has(id));
    if (guidedFetched.length) {
      const ours = await db
        .select({
          id: achievements.id,
          appId: achievements.appId,
          apiName: achievements.apiName,
        })
        .from(achievements)
        .where(inArray(achievements.appId, guidedFetched));
      const idOf = new Map(ours.map((a) => [`${a.appId}:${a.apiName}`, a.id]));
      const rows = guidedFetched.flatMap((appId) =>
        (byApp.get(appId) ?? [])
          .filter((a) => a.unlockedAt)
          .map((a) => ({
            userId,
            achievementId: idOf.get(`${appId}:${a.apiName}`),
            unlockedAt: a.unlockedAt,
          }))
          .filter(
            (
              r,
            ): r is {
              userId: string;
              achievementId: number;
              unlockedAt: Date;
            } => r.achievementId !== undefined,
          ),
      );
      if (rows.length) {
        await db
          .insert(userAchievements)
          .values(rows)
          .onConflictDoUpdate({
            target: [userAchievements.userId, userAchievements.achievementId],
            set: { unlockedAt: sql`excluded.unlocked_at` },
          });
      }
    }

    // Linhas antigas, para detectar platinas novas (anúncio no Discord)
    const oldRows = new Map(
      (
        await db
          .select({
            appId: userGames.appId,
            unlocked: userGames.unlocked,
            total: userGames.total,
          })
          .from(userGames)
          .where(eq(userGames.userId, userId))
      ).map((r) => [r.appId, r]),
    );

    if (owned.length) {
      await db
        .insert(userGames)
        .values(
          owned.map((g) => {
            const list = byApp.get(g.appId);
            return {
              userId,
              appId: g.appId,
              name: g.name,
              playtimeMinutes: g.playtimeMinutes,
              iconHash: g.iconHash,
              unlocked: list ? list.filter((a) => a.unlockedAt).length : null,
              total: list ? list.length : null,
              syncedAt: now,
            };
          }),
        )
        .onConflictDoUpdate({
          target: [userGames.userId, userGames.appId],
          set: {
            name: sql`excluded.name`,
            playtimeMinutes: sql`excluded.playtime_minutes`,
            iconHash: sql`excluded.icon_hash`,
            unlocked: sql`coalesce(excluded.unlocked, ${userGames.unlocked})`,
            total: sql`coalesce(excluded.total, ${userGames.total})`,
            syncedAt: sql`excluded.synced_at`,
          },
        });
    }
    // Jogos que saíram da biblioteca
    await db.delete(userGames).where(
      and(
        eq(userGames.userId, userId),
        ownedIds.length
          ? sql`${userGames.appId} not in (${sql.join(
              ownedIds.map((id) => sql`${id}`),
              sql`, `,
            )})`
          : sql`true`,
      ),
    );

    await db
      .update(users)
      .set({ steamProfilePrivate: false })
      .where(eq(users.id, userId));
    const newRows = new Map(
      owned.map((g) => {
        const list = byApp.get(g.appId);
        const old = oldRows.get(g.appId);
        return [
          g.appId,
          list
            ? {
                unlocked: list.filter((a) => a.unlockedAt).length,
                total: list.length,
              }
            : { unlocked: old?.unlocked ?? null, total: old?.total ?? null },
        ] as const;
      }),
    );
    const nameOf = new Map(owned.map((g) => [g.appId, g.name]));
    await announcePlatinums(
      userId,
      detectNewPlatinums(oldRows, newRows).map((id) => nameOf.get(id) ?? ""),
    );
    return {
      status: "ok",
      games: owned.length,
      withAchievements: byApp.size,
    };
  } catch (err) {
    if (err instanceof PrivateProfileError) {
      await db
        .update(users)
        .set({ steamProfilePrivate: true })
        .where(eq(users.id, userId));
      return { status: "private" };
    }
    // Falha temporária: libera o cooldown para tentar de novo.
    await db
      .update(users)
      .set({ steamSyncedAt: user.syncedAt })
      .where(eq(users.id, userId));
    throw err;
  }
}
