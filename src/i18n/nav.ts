import type { Locale } from "./config";

/** Links extras de navegação (cabeçalho e rodapé). */
export const navText: Record<Locale, { ranking: string; deals: string }> = {
  pt: { ranking: "Ranking", deals: "Ofertas" },
  en: { ranking: "Leaderboard", deals: "Deals" },
};
