import "server-only";
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  lte,
  max,
  ne,
  or,
} from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import {
  achievements,
  achievementTags,
  communityGuides,
  editLog,
  games,
  sources,
  items,
  steps,
  type AchievementTagValue,
} from "@/db/schema";

export const gameTag = (appId: number) => `game-${appId}`;
export const PUBLISHED_TAG = "games-published";

/**
 * Jogo completo para a página pública: resumo, roadmap e conquistas com
 * tags. Cache de 24 h (perfil "days"), invalidado por revalidateTag(gameTag).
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

  const [list, roadmap, checklist, guides, sourceRows, [lastEdit]] =
    await Promise.all([
      db
        .select()
        .from(achievements)
        .where(
          and(
            eq(achievements.appId, game.appId),
            isNull(achievements.removedAt),
          ),
        )
        .orderBy(asc(achievements.id)),
      db
        .select()
        .from(steps)
        .where(eq(steps.appId, game.appId))
        .orderBy(asc(steps.position)),
      db
        .select()
        .from(items)
        .where(eq(items.appId, game.appId))
        .orderBy(asc(items.position), asc(items.id)),
      db
        .select()
        .from(communityGuides)
        .where(eq(communityGuides.appId, game.appId))
        .orderBy(asc(communityGuides.rank)),
      db
        .select()
        .from(sources)
        .where(eq(sources.appId, game.appId))
        .orderBy(asc(sources.id)),
      db
        .select({ at: max(editLog.createdAt) })
        .from(editLog)
        .where(
          and(eq(editLog.appId, game.appId), ne(editLog.action, "import")),
        ),
    ]);

  const tagRows = list.length
    ? await db
        .select()
        .from(achievementTags)
        .where(
          inArray(
            achievementTags.achievementId,
            list.map((a) => a.id),
          ),
        )
    : [];
  const tagsById = new Map<number, AchievementTagValue[]>();
  for (const r of tagRows) {
    tagsById.set(r.achievementId, [
      ...(tagsById.get(r.achievementId) ?? []),
      r.tag,
    ]);
  }

  return {
    game,
    contentUpdatedAt: contentDate([
      lastEdit?.at ?? null,
      ...roadmap.map((r) => r.updatedAt),
      ...checklist.map((r) => r.updatedAt),
    ]),
    steps: roadmap,
    items: checklist,
    communityGuides: guides,
    sources: sourceRows,
    achievements: list.map((a) => ({ ...a, tags: tagsById.get(a.id) ?? [] })),
  };
}

/**
 * Última mudança no conteúdo do guia (editor, roadmap, checklist). Não usa
 * games.updated_at porque o sync diário com a Steam também mexe nele.
 */
function contentDate(dates: (Date | null)[]): Date | null {
  let out: Date | null = null;
  for (const d of dates) if (d && (!out || d > out)) out = d;
  return out;
}

export type GameListFilters = {
  q?: string;
  maxDifficulty?: number;
  maxHours?: number;
};

const listColumns = {
  appId: games.appId,
  slug: games.slug,
  nameEn: games.nameEn,
  namePt: games.namePt,
  headerImageUrl: games.headerImageUrl,
  difficulty: games.difficulty,
  hours: games.hours,
  achievementCount: games.achievementCount,
  updatedAt: games.updatedAt,
};

/** Jogos publicados (sitemap, generateStaticParams, destaques). */
export async function getPublishedGames() {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLISHED_TAG);
  return db
    .select(listColumns)
    .from(games)
    .where(eq(games.status, "published"))
    .orderBy(desc(games.updatedAt));
}

export type GameListItem = Awaited<
  ReturnType<typeof getPublishedGames>
>[number];

/** Busca/listagem com filtros (só publicados). */
export async function searchGames(filters: GameListFilters) {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLISHED_TAG);
  const conds = [eq(games.status, "published")];
  const q = filters.q?.trim();
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    conds.push(or(ilike(games.nameEn, like), ilike(games.namePt, like))!);
  }
  if (filters.maxDifficulty) {
    conds.push(lte(games.difficulty, filters.maxDifficulty));
  }
  if (filters.maxHours) conds.push(lte(games.hours, filters.maxHours));
  return db
    .select(listColumns)
    .from(games)
    .where(and(...conds))
    .orderBy(asc(games.nameEn))
    .limit(60);
}
