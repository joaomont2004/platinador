import type { Locale } from "./config";

const pt = {
  site: {
    name: "Platinador",
    title: "Platinador — guias de platina para jogos da Steam",
    description:
      "Roadmaps, checklists e progresso real das suas conquistas da Steam.",
    footer:
      "Site não afiliado à Valve Corporation. Marcas pertencem aos seus respectivos donos. Dados via Steam Web API.",
    ad: "Publicidade",
    otherLanguage: "English",
  },
  home: {
    heading: "Guias de platina para jogos da Steam",
    intro:
      "Roadmaps, checklists marcáveis e o seu progresso real puxado da Steam. Em construção.",
    loginError: "Não foi possível entrar com a Steam. Tente de novo.",
  },
  auth: {
    signIn: "Entrar com a Steam",
    signOut: "Sair",
    signOutAll: "Sair de todas as sessões",
    account: "Minha conta",
    loading: "Carregando…",
  },
  game: {
    achievements: "Conquistas",
    hidden: "Conquista secreta",
    globalPercent: "dos jogadores",
    guideTitle: (name: string) => `Guia de platina de ${name}`,
    guideDescription: (name: string, n: number) =>
      `Todas as ${n} conquistas de ${name} com roadmap, dicas e checklist do seu progresso na Steam.`,
    home: "Início",
    games: "Jogos",
    difficulty: "Dificuldade",
    hours: (h: number) => `~${h} h`,
    hoursLabel: "Tempo",
    playthroughs: (n: number) => (n === 1 ? "1 zerada" : `${n} zeradas`),
    online: "Tem conquistas online",
    missable: "Tem conquistas perdíveis",
    bugged: (n: number) =>
      n === 1
        ? "1 conquista com bug conhecido"
        : `${n} conquistas com bug conhecido`,
    roadmap: "Roadmap",
    step: (n: number) => `Etapa ${n}`,
    search: "Buscar conquista",
    allTags: "Todas",
    noResults: "Nenhuma conquista encontrada.",
    showSpoiler: "Mostrar spoiler",
    spoiler: "Conquista secreta: clique para revelar",
    notRated: "não avaliado",
    tags: {
      missable: "Perdível",
      online: "Online",
      grind: "Grind",
      story: "História",
      collectible: "Coletável",
      difficulty: "Difícil",
      dlc: "DLC",
      bugged: "Bugada",
    },
  },
  list: {
    title: "Jogos",
    description:
      "Guias de platina publicados, com filtros por dificuldade e tempo.",
    search: "Buscar jogo",
    searchButton: "Buscar",
    maxDifficulty: "Dificuldade máx.",
    maxHours: "Horas máx.",
    any: "Qualquer",
    empty: "Nenhum jogo encontrado.",
    featured: "Guias em destaque",
    seeAll: "Ver todos os jogos",
    achievements: (n: number) => `${n} conquistas`,
  },
};

export type Dictionary = typeof pt;

const en: Dictionary = {
  site: {
    name: "Platinador",
    title: "Platinador — Steam achievement guides",
    description:
      "Roadmaps, checklists and your real Steam achievement progress.",
    footer:
      "Not affiliated with Valve Corporation. Trademarks belong to their respective owners. Data via Steam Web API.",
    ad: "Advertisement",
    otherLanguage: "Português",
  },
  home: {
    heading: "100% achievement guides for Steam games",
    intro:
      "Roadmaps, trackable checklists and your real progress pulled from Steam. Under construction.",
    loginError: "Could not sign in with Steam. Please try again.",
  },
  auth: {
    signIn: "Sign in with Steam",
    signOut: "Sign out",
    signOutAll: "Sign out of all sessions",
    account: "My account",
    loading: "Loading…",
  },
  game: {
    achievements: "Achievements",
    hidden: "Hidden achievement",
    globalPercent: "of players",
    guideTitle: (name: string) => `${name} achievement guide`,
    guideDescription: (name: string, n: number) =>
      `All ${n} ${name} achievements with a roadmap, tips and a checklist of your Steam progress.`,
    home: "Home",
    games: "Games",
    difficulty: "Difficulty",
    hours: (h: number) => `~${h} h`,
    hoursLabel: "Time",
    playthroughs: (n: number) =>
      n === 1 ? "1 playthrough" : `${n} playthroughs`,
    online: "Has online achievements",
    missable: "Has missable achievements",
    bugged: (n: number) =>
      n === 1
        ? "1 achievement with a known bug"
        : `${n} achievements with known bugs`,
    roadmap: "Roadmap",
    step: (n: number) => `Step ${n}`,
    search: "Search achievements",
    allTags: "All",
    noResults: "No achievements found.",
    showSpoiler: "Show spoiler",
    spoiler: "Hidden achievement: click to reveal",
    notRated: "not rated",
    tags: {
      missable: "Missable",
      online: "Online",
      grind: "Grind",
      story: "Story",
      collectible: "Collectible",
      difficulty: "Hard",
      dlc: "DLC",
      bugged: "Bugged",
    },
  },
  list: {
    title: "Games",
    description:
      "Published achievement guides, filterable by difficulty and time.",
    search: "Search games",
    searchButton: "Search",
    maxDifficulty: "Max difficulty",
    maxHours: "Max hours",
    any: "Any",
    empty: "No games found.",
    featured: "Featured guides",
    seeAll: "See all games",
    achievements: (n: number) => `${n} achievements`,
  },
};

const dictionaries: Record<Locale, Dictionary> = { pt, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
