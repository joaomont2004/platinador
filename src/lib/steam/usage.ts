import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { steamApiUsage } from "@/db/schema";
import { env } from "@/env";

/** Limite diário da Steam Web API e o ponto de alerta (70%). */
export const DAILY_LIMIT = 100_000;
export const ALERT_AT = Math.floor(DAILY_LIMIT * 0.7);

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

async function incrementRedis(url: string, token: string): Promise<number> {
  const key = `steam:calls:${todayUtc()}`;
  const res = await fetch(`${url.replace(/\/+$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, "172800"],
    ]),
    signal: AbortSignal.timeout(3_000),
  });
  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  const [incr] = (await res.json()) as [{ result: number }];
  return incr.result;
}

async function incrementPostgres(): Promise<number> {
  const [row] = await db
    .insert(steamApiUsage)
    .values({ day: todayUtc(), calls: 1 })
    .onConflictDoUpdate({
      target: steamApiUsage.day,
      set: { calls: sql`${steamApiUsage.calls} + 1` },
    })
    .returning({ calls: steamApiUsage.calls });
  return row.calls;
}

/**
 * Conta uma chamada à Web API (Redis se configurado, senão Postgres) e
 * avisa no log ao cruzar 70% do limite diário. Nunca derruba a chamada.
 */
export async function countSteamApiCall(): Promise<void> {
  try {
    const { REDIS_URL, REDIS_TOKEN } = env();
    const calls =
      REDIS_URL && REDIS_TOKEN
        ? await incrementRedis(REDIS_URL, REDIS_TOKEN)
        : await incrementPostgres();
    if (calls === ALERT_AT || calls === DAILY_LIMIT) {
      console.error(
        `[steam] ALERTA: ${calls} chamadas hoje (${Math.round((calls / DAILY_LIMIT) * 100)}% do limite diário)`,
      );
    }
  } catch (err) {
    console.warn("[steam] contador de chamadas indisponível", err);
  }
}
