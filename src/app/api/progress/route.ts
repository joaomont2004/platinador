import { connection, type NextRequest } from "next/server";
import { env } from "@/env";
import { currentSessionId } from "@/lib/auth/session";
import { getCurrentUser } from "@/lib/auth/dal";
import { handleToggle } from "@/lib/progress/handlers";
import {
  checkedItemIds,
  progressDeps,
  unlockedAchievementIds,
} from "@/lib/progress/server";
import { csrfTokenFor } from "@/lib/security/csrf";

const noStore = { "Cache-Control": "private, no-store" };

/** Progresso do usuário logado num jogo + token CSRF da sessão. */
export async function GET(request: NextRequest) {
  await connection();
  const appId = Number(request.nextUrl.searchParams.get("appId"));
  if (!Number.isInteger(appId) || appId <= 0) {
    return Response.json({ error: "invalid_app" }, { status: 400 });
  }
  const [user, sessionId] = await Promise.all([
    getCurrentUser(),
    currentSessionId(),
  ]);
  if (!user || !sessionId) {
    return Response.json({ loggedIn: false }, { headers: noStore });
  }
  const [checked, unlocked] = await Promise.all([
    checkedItemIds(user.id, appId),
    unlockedAchievementIds(user.id, appId),
  ]);
  return Response.json(
    {
      loggedIn: true,
      checked,
      unlocked,
      csrf: csrfTokenFor(sessionId, env().SESSION_SECRET),
    },
    { headers: noStore },
  );
}

/** Marca/desmarca um item: { itemId, checked }. */
export async function POST(request: NextRequest) {
  await connection();
  return handleToggle(request, progressDeps);
}
