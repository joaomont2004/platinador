/**
 * Monta o retrato de um jogo a partir da Steam, sem tocar no banco:
 * schema (EN + PT), % globais e dados da loja. Puro e testável.
 */
import type { SchemaAchievement, SteamClient } from "@/lib/steam/client";

export type SteamStatus =
  "ok" | "removed_from_store" | "no_achievements" | "hidden_schema";

export type AchievementSnapshot = {
  apiName: string;
  nameEn: string;
  namePt: string | null;
  descriptionEn: string | null;
  descriptionPt: string | null;
  hidden: boolean;
  iconUrl: string | null;
  iconGrayUrl: string | null;
  globalPercent: number | null;
};

export type GameSnapshot = {
  appId: number;
  nameEn: string;
  namePt: string | null;
  headerImageUrl: string | null;
  /** IDs de gênero da loja (vazio se a loja não respondeu). */
  genres: string[];
  steamStatus: SteamStatus;
  achievements: AchievementSnapshot[];
};

export class GameNotFoundError extends Error {
  constructor(public readonly appId: number) {
    super(`App ${appId} não encontrado na Steam`);
    this.name = "GameNotFoundError";
  }
}

const emptyToNull = (s: string | undefined) => (s && s.trim() ? s : null);

export async function fetchGameSnapshot(
  appId: number,
  client: Pick<
    SteamClient,
    "getSchemaForGame" | "getGlobalPercentages" | "getAppDetails"
  >,
  fallbackName?: string,
): Promise<GameSnapshot> {
  const [storeEn, storePt, schemaEn, schemaPt, percents] = await Promise.all([
    client.getAppDetails(appId, "english"),
    client.getAppDetails(appId, "brazilian"),
    client.getSchemaForGame(appId, "english"),
    client.getSchemaForGame(appId, "brazilian"),
    client.getGlobalPercentages(appId),
  ]);

  const ptByName = new Map<string, SchemaAchievement>(
    schemaPt.map((a) => [a.name, a]),
  );

  const achievements: AchievementSnapshot[] = schemaEn.map((a) => {
    const pt = ptByName.get(a.name);
    const percent = percents.get(a.name);
    return {
      apiName: a.name,
      nameEn: a.displayName,
      // A Steam devolve o texto em inglês quando não há tradução.
      namePt: pt && pt.displayName !== a.displayName ? pt.displayName : null,
      descriptionEn: emptyToNull(a.description),
      descriptionPt:
        pt && pt.description !== a.description
          ? emptyToNull(pt.description)
          : null,
      hidden: a.hidden === 1,
      iconUrl: emptyToNull(a.icon),
      iconGrayUrl: emptyToNull(a.icongray),
      globalPercent: percent === undefined ? null : percent,
    };
  });

  let steamStatus: SteamStatus = "ok";
  if (achievements.length === 0) {
    // Tem % globais mas o schema veio vazio: o desenvolvedor esconde.
    steamStatus = percents.size > 0 ? "hidden_schema" : "no_achievements";
  } else if (!storeEn) {
    steamStatus = "removed_from_store";
  }

  const nameEn = storeEn?.name ?? fallbackName;
  if (!nameEn) throw new GameNotFoundError(appId);
  const namePt = storePt?.name && storePt.name !== nameEn ? storePt.name : null;

  return {
    appId,
    nameEn,
    namePt,
    headerImageUrl: storeEn?.header_image ?? null,
    genres: (storeEn?.genres ?? []).map((g) => g.id),
    steamStatus,
    achievements,
  };
}
