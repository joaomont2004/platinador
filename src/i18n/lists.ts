import type { Locale } from "./config";

/** Textos fixos das páginas de listas (/listas). */
const pt = {
  nav: "Listas",
  indexTitle: "Listas de platinas: fáceis, rápidas, sem perdíveis e mais",
  indexHeading: "Listas de platinas",
  indexDescription:
    "Platinas fáceis, rápidas, sem perdíveis, as mais difíceis e por gênero. Listas montadas a partir dos guias do Platinador e atualizadas a cada guia novo.",
  indexIntro:
    "Cada lista é montada a partir dos dados dos nossos guias (dificuldade, tempo estimado, conquistas perdíveis e gênero na Steam) e se atualiza sozinha quando um guia novo é publicado.",
  games: (n: number) => `${n} ${n === 1 ? "jogo" : "jogos"}`,
  summary: (n: number, avgHours: number | null) =>
    `${n} ${n === 1 ? "jogo" : "jogos"} nesta lista` +
    (avgHours ? `, com tempo médio de platina de ${avgHours} h.` : "."),
  extremes: (shortest: string, h: number) =>
    `A platina mais curta da lista é ${shortest}, com cerca de ${h} h.`,
  howWeChoose: "Como a lista é montada",
  tipsTitle: "Dicas para essas platinas",
  gamesTitle: "Os jogos",
  otherLists: "Outras listas",
  allLists: "Ver todas as listas",
  inLists: "Este jogo aparece nas listas",
  homeTitle: "Listas de platinas",
  missable: "Tem perdíveis",
  empty: "Ainda não há guias publicados nesta lista.",
};

const en: typeof pt = {
  nav: "Lists",
  indexTitle: "Platinum lists: easy, quick, no missables and more",
  indexHeading: "Platinum lists",
  indexDescription:
    "Easy, quick, no-missable and hardest platinums, plus lists by genre. Built from Platinador's guides and updated with every new guide.",
  indexIntro:
    "Each list is built from our guides' data (difficulty, estimated time, missable achievements and Steam genre) and updates itself when a new guide is published.",
  games: (n: number) => `${n} ${n === 1 ? "game" : "games"}`,
  summary: (n: number, avgHours: number | null) =>
    `${n} ${n === 1 ? "game" : "games"} on this list` +
    (avgHours ? `, with an average platinum time of ${avgHours} h.` : "."),
  extremes: (shortest: string, h: number) =>
    `The shortest platinum on the list is ${shortest}, at about ${h} h.`,
  howWeChoose: "How this list is built",
  tipsTitle: "Tips for these platinums",
  gamesTitle: "The games",
  otherLists: "Other lists",
  allLists: "See all lists",
  inLists: "This game is on these lists",
  homeTitle: "Platinum lists",
  missable: "Has missables",
  empty: "There are no published guides on this list yet.",
};

export const listsText = (lang: Locale) => (lang === "pt" ? pt : en);
