import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { env, appUrl } from "@/env";
import { localePath } from "@/i18n/urls";
import { platinumAnnouncement } from "./format";

/**
 * Anuncia platinas novas no webhook do Discord. Sem DISCORD_WEBHOOK_URL não
 * faz nada; nunca lança erro (não pode quebrar o sync).
 */
export async function announcePlatinums(
  userId: string,
  gameNames: string[],
): Promise<void> {
  try {
    const url = env().DISCORD_WEBHOOK_URL;
    if (!url || !gameNames.length) return;
    const [u] = await db
      .select({
        name: users.name,
        handle: users.handle,
        publicProfile: users.publicProfile,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    if (!u || !u.publicProfile || !u.handle) return;
    const profileUrl = appUrl() + localePath("pt", `/u/${u.handle}`);
    for (const gameName of gameNames) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          content: platinumAnnouncement({
            userName: u.name ?? u.handle,
            gameName,
            profileUrl,
          }),
          allowed_mentions: { parse: [] },
        }),
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) console.error("[discord] webhook falhou", res.status);
    }
  } catch (err) {
    console.error("[discord] falha ao anunciar platina", err);
  }
}
