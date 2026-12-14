import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { communityGuides } from "@/db/schema";
import { steam } from "@/lib/steam";

/**
 * Atualiza os 5 guias da comunidade mais votados de um jogo. Guarda só
 * metadados (título, autor, nota, id); o card linka para a Steam.
 */
export async function refreshCommunityGuides(appId: number): Promise<number> {
  const client = steam();
  const guides = await client.queryGuides(appId, 5);
  const creators = [
    ...new Set(guides.map((g) => g.creator).filter((c): c is string => !!c)),
  ];
  const names = new Map<string, string>();
  if (creators.length) {
    const players = await client.getPlayerSummaries(creators).catch(() => []);
    for (const p of players) names.set(p.steamid, p.personaname);
  }
  const now = new Date();
  await db.delete(communityGuides).where(eq(communityGuides.appId, appId));
  if (guides.length) {
    await db.insert(communityGuides).values(
      guides.map((g, i) => ({
        publishedFileId: g.publishedFileId,
        appId,
        title: g.title.slice(0, 300),
        authorSteamId: g.creator,
        authorName: g.creator ? (names.get(g.creator) ?? null) : null,
        score: g.score,
        votes: g.votes,
        rank: i + 1,
        fetchedAt: now,
      })),
    );
  }
  return guides.length;
}
