import { NextResponse } from "next/server";
import { appUrl } from "@/env";
import { buildGuideResponse, parseAppId } from "@/lib/games/guide-api";
import { getPublishedGames } from "@/lib/games/queries";

/** API pública somente leitura, usada pela extensão de navegador. */
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: { ...CORS, "Access-Control-Max-Age": "86400" },
  });
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ appId: string }> },
) {
  const appId = parseAppId((await ctx.params).appId);
  if (appId === null) {
    return NextResponse.json(
      { error: "appId inválido" },
      { status: 400, headers: CORS },
    );
  }
  try {
    const games = await getPublishedGames();
    const body = buildGuideResponse(
      games.find((g) => g.appId === appId),
      appUrl(),
    );
    return NextResponse.json(body, {
      headers: { ...CORS, "Cache-Control": "public, max-age=3600" },
    });
  } catch (err) {
    console.error(
      "[guide-api] falha",
      err instanceof Error ? err.message : err,
    );
    return NextResponse.json(
      { error: "indisponível" },
      { status: 503, headers: { ...CORS, "Cache-Control": "no-store" } },
    );
  }
}
