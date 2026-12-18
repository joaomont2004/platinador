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
    legal: {
      privacy: "Privacidade",
      terms: "Termos de uso",
      about: "Sobre",
      contact: "Contato",
      cookies: "Preferências de cookies",
    },
    consent: {
      title: "Cookies e anúncios",
      body: "Usamos um cookie essencial para o login. Com a sua permissão, também carregamos anúncios do Google (que usam cookies) para manter o site gratuito.",
      policy: "Política de privacidade",
      accept: "Aceitar tudo",
      reject: "Só essenciais",
      customize: "Personalizar",
      ads: "Anúncios (Google AdSense)",
      analytics: "Medição de audiência",
      save: "Salvar escolha",
    },
    otherLanguage: "English",
  },
  home: {
    heading: "Guias de platina para jogos da Steam",
    loginError: "Não foi possível entrar com a Steam. Tente de novo.",
  },
  auth: {
    signIn: "Entrar com a Steam",
    signOut: "Sair",
    signOutAll: "Sair de todas as sessões",
    account: "Minha conta",
    editor: "Painel de editor",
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
    unlocked: "Desbloqueada",
    hideUnlocked: "Esconder já desbloqueadas",
    nextEasiest: "Próximas mais fáceis",
    nextHint: "As que mais jogadores têm, entre as que faltam para você.",
    sortCommon: "Mais comuns primeiro",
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
  buy: {
    title: "Onde comprar a key",
    note: "Links de afiliado: se você comprar por eles, o site ganha uma comissão sem custo extra para você.",
  },
  suggest: {
    title: "Encontrou um erro? Sugira uma correção",
    intro:
      "Sua sugestão vai para a fila de revisão dos editores. Precisa estar logado com a Steam. Não use links.",
    achievement: "Conquista (opcional)",
    general: "Guia em geral",
    body: "O que está errado e como deveria ser",
    placeholder: "Ex.: o anel fica atrás da ilusão, não antes da ponte.",
    send: "Enviar sugestão",
    sending: "Enviando…",
    ok: "Obrigado! Sua sugestão foi enviada para revisão.",
    errors: {
      login: "Entre com a Steam para enviar sugestões.",
      invalid: "Escreva entre 10 e 2000 caracteres.",
      links: "Tire os links do texto, por favor.",
      rate: "Muitas sugestões em pouco tempo. Tente de novo mais tarde.",
      failed: "Não foi possível enviar agora. Tente de novo.",
    },
    signIn: "Entrar",
  },
  checklist: {
    title: "Checklist",
    progress: "{done} de {total} itens",
    hideChecked: "Esconder itens marcados",
    missable: "Perdível",
    guestNote:
      "Seu progresso fica salvo só neste navegador. Entre com a Steam para guardar na sua conta.",
    importOffer:
      "Você marcou {n} item(ns) neste navegador antes de entrar. Importar para sua conta?",
    importButton: "Importar",
    dismiss: "Agora não",
    error: "Não foi possível salvar. Tente de novo.",
    general: "Gerais",
  },
  profile: {
    title: "Meu perfil",
    sync: "Sincronizar com a Steam",
    lastSync: "Última sincronização",
    never: "nunca",
    synced: "Sincronizado!",
    cooldown:
      "Aguarde alguns minutos para sincronizar de novo (limite de 10 min).",
    failed: "A Steam não respondeu. Tente de novo em instantes.",
    privateTitle: "Seus detalhes de jogo estão privados na Steam",
    privateSteps: [
      "Abra seu perfil na Steam e clique em Editar perfil.",
      "Vá em Configurações de privacidade.",
      "Em Detalhes de jogo, escolha Público (e desmarque 'Sempre manter meu tempo total de jogo privado' se quiser ver horas).",
      "Volte aqui e clique em Sincronizar com a Steam.",
    ],
    library: "Biblioteca",
    empty: "Nenhum jogo ainda. Sincronize para puxar sua biblioteca.",
    hasGuide: "Tem guia",
    hours: (m: number) => `${Math.round(m / 60)} h jogadas`,
    publicProfile: "Perfil público",
    publicOff:
      "Seu perfil está privado. Ligue para ter uma página pública com sua biblioteca e progresso.",
    publicOn: "Seu perfil público está em",
    enablePublic: "Ligar perfil público",
    disablePublic: "Desligar perfil público",
    deleteTitle: "Apagar minha conta",
    deleteText:
      "Remove sua conta, sessões, checklists e conquistas sincronizadas. Não dá para desfazer.",
    deleteConfirm: "Entendo que isso é permanente",
    deleteButton: "Apagar minha conta",
    viewProfile: "Ver meu perfil e biblioteca",
    publicHeading: (name: string) => `Perfil de ${name}`,
  },
  sources: {
    communityTitle: "Guias da comunidade",
    communityNote:
      "Guias escritos por jogadores na Steam, mais bem avaliados. Abrem no site da Steam.",
    by: "por",
    rating: (pct: number, votes: number) =>
      `${pct}% positivos · ${votes} votos`,
    title: "Fontes",
    intro:
      "Este guia foi escrito pela equipe do Platinador com base nas fontes abaixo.",
    adapted: (license: string) =>
      `Trechos adaptados desta fonte, disponíveis sob a licença ${license}. O conteúdo adaptado é compartilhado sob a mesma licença.`,
    license: "Licença",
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
  seo: {
    achievementTitle: (ach: string, game: string) =>
      `Conquista “${ach}” em ${game}: como conseguir`,
    achievementHeading: (ach: string) => `Como conseguir “${ach}”`,
    achievementFallbackDescription: (ach: string, game: string) =>
      `Como desbloquear a conquista ${ach} em ${game}, com dica, checklist e roadmap de platina.`,
    howTo: "Como conseguir",
    checklistTitle: "O que você precisa marcar",
    inSteps: "Onde ela entra no roadmap",
    fullGuide: (game: string) => `Guia de platina completo de ${game}`,
    openFullGuide: "Abrir o guia completo",
    moreAchievements: (game: string) => `Outras conquistas de ${game}`,
    tipLink: "Ver página da conquista",
    similarTitle: "Jogos parecidos",
    missableInStep: "Perdível nesta etapa",
    missableInStepHint:
      "Dá para perder estas conquistas aqui. Leia a dica de cada uma antes de avançar:",
    lostTitle: "Sua platina caiu",
    lostTextOne:
      "A Steam adicionou 1 conquista nova (DLC ou atualização) e ela ainda falta para você.",
    lostText:
      "A Steam adicionou {n} conquistas novas (DLC ou atualização) e elas ainda faltam para você.",
    lostSee: "Ver as que faltam",
    lostProfileTitle: "Platinas que caíram",
    lostProfileHint:
      "Você tinha 100% nestes jogos, mas saíram conquistas novas na Steam.",
    newBadge: "Nova",
  },
  plat: {
    share: {
      label: "Compartilhar",
      whatsapp: "WhatsApp",
      copy: "Copiar link",
      copied: "Link copiado!",
      more: "Mais opções",
    },
    og: {
      tagline: "Guias de platina da Steam com o seu progresso real",
      guide: "Guia de platina",
      rarest: "Mais rara",
    },
    rarest: "Mais rara",
    rarestHint: "dos jogadores da Steam têm a conquista mais rara deste jogo",
    facts: {
      difficultyNo: "Dificuldade não afeta conquistas",
      difficultyYes: "Há conquistas de dificuldade",
      freeRoamYes: "Dá para voltar depois do final",
      freeRoamNo: "Não dá para voltar depois do final: faça tudo antes",
      updated: (d: string) => `Guia atualizado em ${d}`,
    },
    stats: {
      platinums: "Platinas",
      inProgress: "Em andamento",
      avg: "Conclusão média",
    },
    shelf: {
      title: "Platinas",
      empty:
        "Nenhuma platina ainda. Quando você fizer 100% de um jogo na Steam, ele aparece aqui.",
      badge: "Platinado",
      count: (n: number) => (n === 1 ? "1 conquista" : `${n} conquistas`),
      coverage:
        "Contamos os jogos com guia e os 30 mais jogados da biblioteca.",
    },
    progress: {
      label: "{u} de {t} conquistas na Steam",
      platinumTitle: "Platinado!",
      platinumText: (name: string) =>
        `Você tem todas as conquistas de ${name}.`,
      shareText: (name: string) => `Platinei ${name} 🏆`,
      sync: "Atualizar no perfil",
      guestTitle: "Veja quais conquistas você já tem",
      guestText: (n: number) =>
        `Entre com a Steam e as ${n} conquistas deste guia se marcam sozinhas com o seu progresso real.`,
    },
    profileShare: (name: string) => `Perfil de ${name} no Platinador`,
    next: {
      title: "O que platinar a seguir",
      hint: "Jogos da sua biblioteca que estão mais perto da platina, pelas horas estimadas do guia.",
      left: (n: number) =>
        n === 1 ? "falta 1 conquista" : `faltam ${n} conquistas`,
      hoursLeft: (h: number) => `~${h} h restantes`,
      noGuide: "Sem guia ainda",
      openGuide: "Abrir guia",
    },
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
    legal: {
      privacy: "Privacy",
      terms: "Terms of use",
      about: "About",
      contact: "Contact",
      cookies: "Cookie preferences",
    },
    consent: {
      title: "Cookies and ads",
      body: "We use one essential cookie for sign-in. With your permission we also load Google ads (which use cookies) to keep the site free.",
      policy: "Privacy policy",
      accept: "Accept all",
      reject: "Essential only",
      customize: "Customize",
      ads: "Ads (Google AdSense)",
      analytics: "Audience measurement",
      save: "Save choice",
    },
    otherLanguage: "Português",
  },
  home: {
    heading: "100% achievement guides for Steam games",
    loginError: "Could not sign in with Steam. Please try again.",
  },
  auth: {
    signIn: "Sign in with Steam",
    signOut: "Sign out",
    signOutAll: "Sign out of all sessions",
    account: "My account",
    editor: "Editor panel",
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
    unlocked: "Unlocked",
    hideUnlocked: "Hide unlocked",
    nextEasiest: "Easiest next",
    nextHint: "The ones most players have, among those you're missing.",
    sortCommon: "Most common first",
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
  buy: {
    title: "Where to buy a key",
    note: "Affiliate links: if you buy through them, the site earns a commission at no extra cost to you.",
  },
  suggest: {
    title: "Spotted a mistake? Suggest a fix",
    intro:
      "Your suggestion goes to the editors' review queue. You need to be signed in with Steam. Please don't include links.",
    achievement: "Achievement (optional)",
    general: "Guide in general",
    body: "What is wrong and how it should read",
    placeholder:
      "E.g. the ring is behind the illusory wall, not before the bridge.",
    send: "Send suggestion",
    sending: "Sending…",
    ok: "Thanks! Your suggestion was sent for review.",
    errors: {
      login: "Sign in with Steam to send suggestions.",
      invalid: "Write between 10 and 2000 characters.",
      links: "Please remove the links from the text.",
      rate: "Too many suggestions in a short time. Try again later.",
      failed: "Could not send right now. Please try again.",
    },
    signIn: "Sign in",
  },
  checklist: {
    title: "Checklist",
    progress: "{done} of {total} items",
    hideChecked: "Hide checked items",
    missable: "Missable",
    guestNote:
      "Your progress is saved only in this browser. Sign in with Steam to keep it in your account.",
    importOffer:
      "You checked {n} item(s) in this browser before signing in. Import them to your account?",
    importButton: "Import",
    dismiss: "Not now",
    error: "Could not save. Please try again.",
    general: "General",
  },
  profile: {
    title: "My profile",
    sync: "Sync with Steam",
    lastSync: "Last sync",
    never: "never",
    synced: "Synced!",
    cooldown:
      "Please wait a few minutes before syncing again (10-minute limit).",
    failed: "Steam did not respond. Please try again shortly.",
    privateTitle: "Your game details are private on Steam",
    privateSteps: [
      "Open your Steam profile and click Edit Profile.",
      "Go to Privacy Settings.",
      "Set Game details to Public (and untick 'Always keep my total playtime private' to see hours).",
      "Come back and click Sync with Steam.",
    ],
    library: "Library",
    empty: "No games yet. Sync to pull your library.",
    hasGuide: "Has guide",
    hours: (m: number) => `${Math.round(m / 60)} h played`,
    publicProfile: "Public profile",
    publicOff:
      "Your profile is private. Turn it on to get a public page with your library and progress.",
    publicOn: "Your public profile is at",
    enablePublic: "Turn on public profile",
    disablePublic: "Turn off public profile",
    deleteTitle: "Delete my account",
    deleteText:
      "Removes your account, sessions, checklists and synced achievements. This cannot be undone.",
    deleteConfirm: "I understand this is permanent",
    deleteButton: "Delete my account",
    viewProfile: "See my profile and library",
    publicHeading: (name: string) => `${name}'s profile`,
  },
  sources: {
    communityTitle: "Community guides",
    communityNote:
      "Top-rated guides written by players on Steam. They open on the Steam website.",
    by: "by",
    rating: (pct: number, votes: number) => `${pct}% positive · ${votes} votes`,
    title: "Sources",
    intro:
      "This guide was written by the Platinador team based on the sources below.",
    adapted: (license: string) =>
      `Passages adapted from this source, available under ${license}. Adapted content is shared under the same license.`,
    license: "License",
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
  seo: {
    achievementTitle: (ach: string, game: string) =>
      `“${ach}” achievement in ${game}: how to unlock`,
    achievementHeading: (ach: string) => `How to unlock “${ach}”`,
    achievementFallbackDescription: (ach: string, game: string) =>
      `How to unlock the ${ach} achievement in ${game}, with a tip, checklist and platinum roadmap.`,
    howTo: "How to get it",
    checklistTitle: "What you need to check off",
    inSteps: "Where it fits in the roadmap",
    fullGuide: (game: string) => `Full ${game} achievement guide`,
    openFullGuide: "Open the full guide",
    moreAchievements: (game: string) => `More ${game} achievements`,
    tipLink: "Open achievement page",
    similarTitle: "Similar games",
    missableInStep: "Missable in this step",
    missableInStepHint:
      "You can miss these achievements here. Read each tip before moving on:",
    lostTitle: "Your platinum dropped",
    lostTextOne:
      "Steam added 1 new achievement (DLC or update) that you don't have yet.",
    lostText:
      "Steam added {n} new achievements (DLC or update) that you don't have yet.",
    lostSee: "See what's missing",
    lostProfileTitle: "Platinums that dropped",
    lostProfileHint:
      "You had 100% in these games, but Steam added new achievements.",
    newBadge: "New",
  },
  plat: {
    share: {
      label: "Share",
      whatsapp: "WhatsApp",
      copy: "Copy link",
      copied: "Link copied!",
      more: "More options",
    },
    og: {
      tagline: "Steam platinum guides with your real progress",
      guide: "Platinum guide",
      rarest: "Rarest",
    },
    rarest: "Rarest",
    rarestHint: "of Steam players have this game's rarest achievement",
    facts: {
      difficultyNo: "Difficulty doesn't affect achievements",
      difficultyYes: "Has difficulty achievements",
      freeRoamYes: "You can go back after the ending",
      freeRoamNo: "No going back after the ending: do everything first",
      updated: (d: string) => `Guide updated on ${d}`,
    },
    stats: {
      platinums: "Platinums",
      inProgress: "In progress",
      avg: "Avg. completion",
    },
    shelf: {
      title: "Platinums",
      empty:
        "No platinums yet. When you get 100% of a game on Steam, it shows up here.",
      badge: "Platinum",
      count: (n: number) => (n === 1 ? "1 achievement" : `${n} achievements`),
      coverage: "We count games with a guide and your 30 most played games.",
    },
    progress: {
      label: "{u} of {t} achievements on Steam",
      platinumTitle: "Platinum!",
      platinumText: (name: string) => `You have every achievement in ${name}.`,
      shareText: (name: string) => `I platinumed ${name} 🏆`,
      sync: "Refresh on your profile",
      guestTitle: "See which achievements you already have",
      guestText: (n: number) =>
        `Sign in with Steam and all ${n} achievements in this guide tick themselves off with your real progress.`,
    },
    profileShare: (name: string) => `${name}'s profile on Platinador`,
    next: {
      title: "What to platinum next",
      hint: "Games in your library closest to platinum, by the guide's time estimate.",
      left: (n: number) =>
        n === 1 ? "1 achievement left" : `${n} achievements left`,
      hoursLeft: (h: number) => `~${h} h left`,
      noGuide: "No guide yet",
      openGuide: "Open guide",
    },
  },
};

const dictionaries: Record<Locale, Dictionary> = { pt, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
