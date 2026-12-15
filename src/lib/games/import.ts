import "server-only";
import { and, eq, inArray, isNull, notInArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { achievements, games } from "@/db/schema";
import { steam } from "@/lib/steam";
import { refreshCommunityGuides } from "./community";
import { slugify } from "./slug";
import { fetchGameSnapshot } from "./snapshot";

export type ImportResult = {
  appId: number;
  name: string;
  created: boolean;
  steamStatus: string;
  total: number;
  added: string[];
  removed: string[];
};

async function uniqueSlug(base: string, appId: number): Promise<string> {
  const [taken] = await db
    .select({ appId: games.appId })
    .from(games)
    .where(eq(games.slug, base))
    .limit(1);
  return !taken || taken.appId === appId ? base : `${base}-${appId}`;
}

/**
 * Importa ou atualiza um jogo pelo appId: schema + % globais + nome e capa.
 * Conquistas novas num jogo já existente marcam o guia como "precisa
 * revisão"; conquistas que sumiram do schema ganham removedAt.
 */
export async function importGame(appId: number): Promise<ImportResult> {
  const [existing] = await db
    .select({ nameEn: games.nameEn, slug: games.slug })
    .from(games)
    .where(eq(games.appId, appId))
    .limit(1);

  const snap = await fetchGameSnapshot(appId, steam(), existing?.nameEn);

  const known = await db
    .select({ apiName: achievements.apiName })
    .from(achievements)
    .where(and(eq(achievements.appId, appId), isNull(achievements.removedAt)));
  const knownSet = new Set(known.map((k) => k.apiName));
  const currentNames = snap.achievements.map((a) => a.apiName);
  const added = currentNames.filter((n) => !knownSet.has(n));
  const removed = [...knownSet].filter((n) => !currentNames.includes(n));
  // Schema escondido/vazio não é motivo para "remover" o que já temos.
  const schemaUsable = snap.achievements.length > 0;

  const now = new Date();
  const slug =
    existing?.slug ?? (await uniqueSlug(slugify(snap.nameEn), appId));

  await db
    .insert(games)
    .values({
      appId,
      slug,
      nameEn: snap.nameEn,
      namePt: snap.namePt,
      headerImageUrl: snap.headerImageUrl,
      genres: snap.genres,
      steamStatus: snap.steamStatus,
      achievementCount: snap.achievements.length,
      lastSyncedAt: now,
    })
    .onConflictDoUpdate({
      target: games.appId,
      set: {
        nameEn: snap.nameEn,
        namePt: snap.namePt,
        headerImageUrl: snap.headerImageUrl,
        ...(snap.genres.length ? { genres: snap.genres } : {}),
        steamStatus: snap.steamStatus,
        ...(schemaUsable ? { achievementCount: snap.achievements.length } : {}),
        ...(existing && added.length > 0 ? { needsReview: true } : {}),
        lastSyncedAt: now,
        updatedAt: now,
      },
    });

  if (schemaUsable) {
    await db
      .insert(achievements)
      .values(snap.achievements.map((a) => ({ ...a, appId })))
      .onConflictDoUpdate({
        target: [achievements.appId, achievements.apiName],
        set: {
          nameEn: sql`excluded.name_en`,
          namePt: sql`excluded.name_pt`,
          descriptionEn: sql`excluded.description_en`,
          descriptionPt: sql`excluded.description_pt`,
          hidden: sql`excluded.hidden`,
          iconUrl: sql`excluded.icon_url`,
          iconGrayUrl: sql`excluded.icon_gray_url`,
          globalPercent: sql`excluded.global_percent`,
          removedAt: sql`null`,
          updatedAt: now,
        },
      });
    if (removed.length > 0) {
      await db
        .update(achievements)
        .set({ removedAt: now, updatedAt: now })
        .where(
          and(
            eq(achievements.appId, appId),
            inArray(achievements.apiName, removed),
            notInArray(achievements.apiName, currentNames),
          ),
        );
    }
  }

  return {
    appId,
    name: snap.nameEn,
    created: !existing,
    steamStatus: snap.steamStatus,
    total: snap.achievements.length,
    added: existing ? added : [],
    removed: schemaUsable ? removed : [],
  };
}

/** Atualiza todos os jogos publicados (usado pelo cron diário). */
export async function syncPublishedGames() {
  const rows = await db
    .select({ appId: games.appId })
    .from(games)
    .where(eq(games.status, "published"));
  const results: ImportResult[] = [];
  const errors: { appId: number; error: string }[] = [];
  for (const { appId } of rows) {
    try {
      results.push(await importGame(appId));
      // Guias da comunidade: cache de 24 h (o cron é diário).
      await refreshCommunityGuides(appId).catch((err: unknown) =>
        console.warn(`[cron] guias da comunidade ${appId}`, err),
      );
    } catch (err) {
      errors.push({
        appId,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return { results, errors };
}
