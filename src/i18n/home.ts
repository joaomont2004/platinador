import type { Locale } from "./config";

/** Textos da vitrine da home: chamada para visitantes e painel de quem entrou. */
const pt = {
  intro:
    "Roadmaps, dicas de cada conquista e um checklist que se marca sozinho com o seu progresso real da Steam.",
  guest: {
    title: "Conecte sua Steam e veja o seu progresso de verdade",
    text: "Entre com a Steam e cada guia marca sozinho as conquistas que você já tem. Nada de marcar na mão.",
    cta: "Entrar com a Steam",
    secondary: "Ver os guias",
    safe: "O login acontece no site da Steam: a gente nunca vê a sua senha. Só lemos dados públicos do seu perfil.",
    benefits: [
      {
        title: "Checklist automático",
        text: "Abra um guia e veja na hora o que falta, puxado das suas conquistas.",
      },
      {
        title: "O que platinar a seguir",
        text: "Sua biblioteca ordenada pelos jogos mais perto dos 100%.",
      },
      {
        title: "Estante e desafio do mês",
        text: "Suas platinas num perfil para compartilhar, ranking e selos mensais.",
      },
    ],
    exampleLabel: "Exemplo do seu painel",
    example: [
      { name: "Hollow Knight", u: 58, t: 63 },
      { name: "Celeste", u: 24, t: 32 },
      { name: "Portal 2", u: 51, t: 51 },
    ],
    exampleDone: "Platinado",
  },
  me: {
    title: (name: string) => `Olá, ${name}`,
    subtitle: "Seu progresso na Steam",
    syncedAgo: (ago: string) => `Atualizado ${ago}`,
    refreshing: "Atualizando com a Steam em segundo plano…",
    firstSync:
      "Estamos puxando sua biblioteca da Steam. Recarregue a página em alguns segundos.",
    refresh: "Atualizar agora",
    fullProfile: "Ver perfil completo",
    privateTitle: "Seu perfil de jogos na Steam está privado",
    privateText:
      "Sem isso não conseguimos ler suas conquistas. Veja no seu perfil como deixar público.",
    challengeTitle: "Desafio do mês",
    challengeOwned: (u: number, t: number) =>
      `Você tem ${u} de ${t} conquistas`,
    challengeDone: "Você já platinou! Selo garantido no perfil público.",
    challengeNotOwned: "Você ainda não tem este jogo na biblioteca.",
    challengeUnknown: "Ainda não lemos suas conquistas deste jogo.",
    publicNudge:
      "Ative o perfil público para aparecer no ranking e ganhar os selos dos desafios.",
    publicNudgeCta: "Ativar na minha conta",
    recentTitle: "Conquistas recentes",
    recentHint: "Nos jogos com guia aqui no site.",
    lostTitle: "Sua platina caiu",
    lostText: (n: number) =>
      n === 1
        ? "Um jogo platinado ganhou conquistas novas (DLC ou atualização)."
        : `${n} jogos platinados ganharam conquistas novas (DLC ou atualização).`,
    lostSee: "Ver no perfil",
  },
};

const en: typeof pt = {
  intro:
    "Roadmaps, tips for every achievement and a checklist that ticks itself with your real Steam progress.",
  guest: {
    title: "Connect your Steam and see your real progress",
    text: "Sign in with Steam and every guide ticks off the achievements you already have. No manual checking.",
    cta: "Sign in with Steam",
    secondary: "Browse the guides",
    safe: "Sign-in happens on Steam's own site: we never see your password. We only read public profile data.",
    benefits: [
      {
        title: "Automatic checklist",
        text: "Open a guide and instantly see what's left, pulled from your achievements.",
      },
      {
        title: "What to 100% next",
        text: "Your library sorted by the games closest to completion.",
      },
      {
        title: "Shelf and monthly challenge",
        text: "Your platinums on a shareable profile, a leaderboard and monthly badges.",
      },
    ],
    exampleLabel: "Example of your dashboard",
    example: [
      { name: "Hollow Knight", u: 58, t: 63 },
      { name: "Celeste", u: 24, t: 32 },
      { name: "Portal 2", u: 51, t: 51 },
    ],
    exampleDone: "Platinum",
  },
  me: {
    title: (name: string) => `Hi, ${name}`,
    subtitle: "Your Steam progress",
    syncedAgo: (ago: string) => `Updated ${ago}`,
    refreshing: "Refreshing from Steam in the background…",
    firstSync:
      "We're pulling your Steam library. Reload the page in a few seconds.",
    refresh: "Refresh now",
    fullProfile: "See full profile",
    privateTitle: "Your Steam game details are private",
    privateText:
      "We can't read your achievements without them. Your profile page shows how to make them public.",
    challengeTitle: "Challenge of the month",
    challengeOwned: (u: number, t: number) =>
      `You have ${u} of ${t} achievements`,
    challengeDone:
      "You've got the platinum! Badge secured on your public profile.",
    challengeNotOwned: "This game isn't in your library yet.",
    challengeUnknown: "We haven't read your achievements for this game yet.",
    publicNudge:
      "Turn on your public profile to appear on the leaderboard and earn challenge badges.",
    publicNudgeCta: "Turn it on in my account",
    recentTitle: "Recent achievements",
    recentHint: "In games that have a guide here.",
    lostTitle: "Your platinum dropped",
    lostText: (n: number) =>
      n === 1
        ? "A platinumed game got new achievements (DLC or update)."
        : `${n} platinumed games got new achievements (DLC or update).`,
    lostSee: "See on profile",
  },
};

export const homeText = (lang: Locale) => (lang === "pt" ? pt : en);

/** "há 5 minutos" / "5 minutes ago". */
export function timeAgo(date: Date, lang: Locale, now = new Date()): string {
  const rtf = new Intl.RelativeTimeFormat(lang === "pt" ? "pt-BR" : "en", {
    numeric: "auto",
  });
  const sec = Math.round((date.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(sec);
  if (abs < 60) return rtf.format(Math.round(sec), "second");
  if (abs < 3600) return rtf.format(Math.round(sec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(sec / 3600), "hour");
  return rtf.format(Math.round(sec / 86400), "day");
}
