import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";
import { env } from "@/env";

/**
 * Janela fixa: até `limit` ações por `windowSec` para a chave.
 * Upstash se configurado, senão Postgres. Em falha do contador, deixa passar.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSec: number,
): Promise<boolean> {
  try {
    const { REDIS_URL, REDIS_TOKEN } = env();
    if (REDIS_URL && REDIS_TOKEN) {
      const k = `rl:${key}:${Math.floor(Date.now() / 1000 / windowSec)}`;
      const res = await fetch(`${REDIS_URL.replace(/\/+$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${REDIS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", k],
          ["EXPIRE", k, String(windowSec)],
        ]),
        signal: AbortSignal.timeout(2_000),
      });
      const [incr] = (await res.json()) as [{ result: number }];
      return incr.result <= limit;
    }
    const now = new Date();
    const cutoff = new Date(now.getTime() - windowSec * 1000);
    const [row] = await db
      .insert(rateLimits)
      .values({ key, windowStart: now, count: 1 })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          count: sql`case when ${rateLimits.windowStart} < ${cutoff} then 1 else ${rateLimits.count} + 1 end`,
          windowStart: sql`case when ${rateLimits.windowStart} < ${cutoff} then ${now} else ${rateLimits.windowStart} end`,
        },
      })
      .returning({ count: rateLimits.count });
    return row.count <= limit;
  } catch (err) {
    console.warn("[rate-limit] indisponível", err);
    return true;
  }
}
