import { localePath } from "@/i18n/urls";

export type GuideGame = {
  appId: number;
  slug: string;
  namePt: string | null;
  nameEn: string;
  difficulty: number | null;
  hours: number | null;
  achievementCount: number | null;
};

export type GuideResponse =
  | {
      found: true;
      slug: string;
      namePt: string | null;
      nameEn: string;
      difficulty: number | null;
      hours: number | null;
      achievementCount: number | null;
      urls: { pt: string; en: string };
    }
  | { found: false };

/** appId válido: inteiro positivo em texto puro (sem sinal, espaço ou decimal). */
export function parseAppId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Monta a resposta pública (só dados do jogo, nada de usuários). */
export function buildGuideResponse(
  game: GuideGame | undefined,
  baseUrl: string,
): GuideResponse {
  if (!game) return { found: false };
  const path = `/jogo/${game.slug}`;
  return {
    found: true,
    slug: game.slug,
    namePt: game.namePt,
    nameEn: game.nameEn,
    difficulty: game.difficulty,
    hours: game.hours,
    achievementCount: game.achievementCount,
    urls: {
      pt: `${baseUrl}${localePath("pt", path)}`,
      en: `${baseUrl}${localePath("en", path)}`,
    },
  };
}
