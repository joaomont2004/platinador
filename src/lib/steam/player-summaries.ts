import "server-only";
import { steam } from "./index";

export type SteamPlayer = {
  steamId: string;
  name: string;
  avatarUrl: string | null;
};

/** Nome e avatar de um perfil (ISteamUser/GetPlayerSummaries). */
export async function getPlayerSummary(
  steamId: string,
): Promise<SteamPlayer | null> {
  const players = await steam().getPlayerSummaries([steamId]);
  const p = players.find((x) => x.steamid === steamId);
  if (!p) return null;
  return {
    steamId: p.steamid,
    name: p.personaname,
    avatarUrl: p.avatarfull ?? null,
  };
}
