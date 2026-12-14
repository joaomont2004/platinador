import "server-only";
import { z } from "zod";
import { env } from "@/env";

const playerSchema = z.object({
  steamid: z.string(),
  personaname: z.string(),
  avatarfull: z.url().optional(),
});
const responseSchema = z.object({
  response: z.object({ players: z.array(playerSchema) }),
});

export type SteamPlayer = {
  steamId: string;
  name: string;
  avatarUrl: string | null;
};

/** Nome e avatar de um perfil (ISteamUser/GetPlayerSummaries). */
export async function getPlayerSummary(
  steamId: string,
): Promise<SteamPlayer | null> {
  const url = new URL(
    "https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/",
  );
  url.searchParams.set("key", env().STEAM_API_KEY);
  url.searchParams.set("steamids", steamId);
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`GetPlayerSummaries HTTP ${res.status}`);
  const data = responseSchema.parse(await res.json());
  const p = data.response.players.find((x) => x.steamid === steamId);
  if (!p) return null;
  return {
    steamId: p.steamid,
    name: p.personaname,
    avatarUrl: p.avatarfull ?? null,
  };
}
