import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  achievements,
  achievementTags,
  editLog,
  games,
  items,
  sources,
  steps,
  suggestions,
  users,
} from "@/db/schema";

export async function listAllGames() {
  return db
    .select({
      appId: games.appId,
      nameEn: games.nameEn,
      slug: games.slug,
      status: games.status,
      steamStatus: games.steamStatus,
      needsReview: games.needsReview,
      achievementCount: games.achievementCount,
      featuredAt: games.featuredAt,
      updatedAt: games.updatedAt,
    })
    .from(games)
    .orderBy(desc(games.updatedAt));
}

export async function getEditorGame(appId: number) {
  const [game] = await db
    .select()
    .from(games)
    .where(eq(games.appId, appId))
    .limit(1);
  if (!game) return null;
  const [achs, tags, stepRows, itemRows, history, sourceRows] =
    await Promise.all([
      db
        .select()
        .from(achievements)
        .where(eq(achievements.appId, appId))
        .orderBy(asc(achievements.id)),
      db
        .select({ id: achievementTags.achievementId, tag: achievementTags.tag })
        .from(achievementTags)
        .innerJoin(
          achievements,
          eq(achievements.id, achievementTags.achievementId),
        )
        .where(eq(achievements.appId, appId)),
      db
        .select()
        .from(steps)
        .where(eq(steps.appId, appId))
        .orderBy(asc(steps.position)),
      db
        .select()
        .from(items)
        .where(eq(items.appId, appId))
        .orderBy(asc(items.position), asc(items.id)),
      db
        .select({
          action: editLog.action,
          details: editLog.details,
          createdAt: editLog.createdAt,
          user: users.name,
        })
        .from(editLog)
        .leftJoin(users, eq(users.id, editLog.userId))
        .where(eq(editLog.appId, appId))
        .orderBy(desc(editLog.createdAt))
        .limit(30),
      db.select().from(sources).where(eq(sources.appId, appId)),
    ]);
  const tagSet = new Set(tags.map((t) => `${t.id}:${t.tag}`));
  return {
    game,
    achievements: achs,
    tagSet,
    steps: stepRows,
    items: itemRows,
    history,
    sources: sourceRows,
  };
}

/** Sugestões abertas da comunidade (mais antigas primeiro). */
export async function listOpenSuggestions(appId?: number) {
  return db
    .select({
      id: suggestions.id,
      appId: suggestions.appId,
      gameName: games.nameEn,
      achievementName: achievements.nameEn,
      lang: suggestions.lang,
      body: suggestions.body,
      author: users.name,
      createdAt: suggestions.createdAt,
    })
    .from(suggestions)
    .innerJoin(games, eq(games.appId, suggestions.appId))
    .leftJoin(achievements, eq(achievements.id, suggestions.achievementId))
    .leftJoin(users, eq(users.id, suggestions.userId))
    .where(
      appId === undefined
        ? eq(suggestions.status, "open")
        : and(eq(suggestions.status, "open"), eq(suggestions.appId, appId)),
    )
    .orderBy(asc(suggestions.createdAt))
    .limit(100);
}
