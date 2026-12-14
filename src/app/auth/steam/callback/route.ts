import { sql } from "drizzle-orm";
import { after, connection, NextResponse, type NextRequest } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { env } from "@/env";
import { consumeNonce } from "@/lib/auth/nonce-store";
import { createSession } from "@/lib/auth/session";
import { OpenIdError, verifySteamCallback } from "@/lib/auth/steam-openid";
import { clientIp } from "@/lib/security/client-ip";
import { rateLimit } from "@/lib/security/rate-limit";
import { getPlayerSummary } from "@/lib/steam/player-summaries";
import { syncUserLibrary } from "@/lib/sync/library";

export async function GET(request: NextRequest) {
  await connection();
  const appUrl = env().APP_URL;
  // Cada callback faz 1 chamada à Steam (check_authentication): limita por IP.
  if (!(await rateLimit(`login:${clientIp(request.headers)}`, 20, 600))) {
    return NextResponse.redirect(new URL("/?erro=limite", appUrl), 303);
  }
  let steamId: string;
  try {
    steamId = await verifySteamCallback(request.nextUrl.searchParams, {
      appUrl,
      consumeNonce,
    });
  } catch (err) {
    const reason = err instanceof OpenIdError ? err.reason : "erro interno";
    console.warn(`[auth] callback rejeitado: ${reason}`);
    return NextResponse.redirect(new URL("/?erro=login", appUrl), 303);
  }

  const player = await getPlayerSummary(steamId).catch((err: unknown) => {
    console.error("[auth] GetPlayerSummaries falhou", err);
    return null;
  });
  const name = player?.name ?? `Steam ${steamId}`;
  const avatarUrl = player?.avatarUrl ?? null;

  const [user] = await db
    .insert(users)
    .values({ steamId: BigInt(steamId), name, avatarUrl })
    .onConflictDoUpdate({
      target: users.steamId,
      set: player
        ? { name, avatarUrl, updatedAt: sql`now()` }
        : { updatedAt: sql`now()` },
    })
    .returning({ id: users.id });

  await createSession(user.id, request.headers.get("user-agent"));
  // Sync da biblioteca depois de responder (não atrasa o login).
  after(() =>
    syncUserLibrary(user.id).catch((err: unknown) =>
      console.error("[sync] falhou no login", err),
    ),
  );
  return NextResponse.redirect(new URL("/conta?evento=login", appUrl), 303); // o proxy acrescenta o idioma
}
