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
  },
};

const dictionaries: Record<Locale, Dictionary> = { pt, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
