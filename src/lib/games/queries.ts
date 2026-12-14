import "server-only";
import { and, asc, eq, isNull } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { achievements, games } from "@/db/schema";

export const gameTag = (appId: number) => `game-${appId}`;

/**
 * Jogo + conquistas para as páginas públicas. Cache de 24 h (perfil
 * "days"), invalidado pelo cron/importação via revalidateTag(gameTag).
 */
export async function getGameWithAchievements(slug: string) {
  "use cache";
  cacheLife("days");
  const [game] = await db
    .select()
    .from(games)
    .where(eq(games.slug, slug))
    .limit(1);
  if (!game) return null;
  cacheTag(gameTag(game.appId));
  const list = await db
    .select()
    .from(achievements)
    .where(
      and(eq(achievements.appId, game.appId), isNull(achievements.removedAt)),
    )
    .orderBy(asc(achievements.id));
  return { game, achievements: list };
}

/** Slugs dos jogos publicados (sitemap e generateStaticParams). */
export async function getPublishedGames() {
  "use cache";
  cacheLife("hours");
  cacheTag("games-published");
  return db
    .select({ slug: games.slug, updatedAt: games.updatedAt })
    .from(games)
    .where(eq(games.status, "published"));
}
