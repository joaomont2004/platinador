import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { connection, NextResponse, type NextRequest } from "next/server";
import { env } from "@/env";
import { syncPublishedGames } from "@/lib/games/import";
import { gameTag } from "@/lib/games/queries";

function authorized(request: NextRequest, secret: string | undefined) {
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Cron diário (vercel.json): atualiza jogos publicados e detecta DLC/updates. */
export async function GET(request: NextRequest) {
  await connection();
  if (!authorized(request, env().CRON_SECRET)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { results, errors } = await syncPublishedGames();
  for (const r of results) revalidateTag(gameTag(r.appId), "max");
  const flagged = results.filter((r) => r.added.length > 0);
  if (errors.length) console.error("[cron] falhas na sincronização", errors);
  return NextResponse.json({
    synced: results.length,
    needsReview: flagged.map((r) => ({ appId: r.appId, added: r.added })),
    errors,
  });
}
