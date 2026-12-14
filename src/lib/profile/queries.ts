import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { games, userGames, users } from "@/db/schema";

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
    })
    .from(users)
    .where(and(eq(users.handle, handle), eq(users.publicProfile, true)))
    .limit(1);
  return row ?? null;
}
