import type { Locale } from "./config";

const pt = {
  title: "Ranking e desafio do mês",
  description:
    "Ranking de platinas da comunidade e o desafio mensal de platina do Platinador.",
  challenge: "Desafio do mês",
  challengeText:
    "Platine este jogo até o fim do mês para ganhar o selo no seu perfil. Vale para quem tem perfil público.",
  viewGuide: "Ver o guia",
  homeCardText: "Platine até o fim do mês e ganhe um selo no perfil.",
  seeRanking: "Ranking",
  boardTitle: "Quem já platinou",
  boardEmpty: "Ninguém platinou este jogo ainda. Seja o primeiro!",
  onTime: "No prazo",
  late: "Fora do prazo",
  noDate: "sem data",
  noChallenge: "Nenhum desafio disponível neste mês.",
  rankingTitle: "Ranking de platinas",
  platinums: (n: number) => `${n} ${n === 1 ? "platina" : "platinas"}`,
  emptyRanking:
    "Ainda não há ninguém no ranking. Entre com a Steam e ative o perfil público para aparecer aqui.",
  goProfile: "Ir para o meu perfil",
  position: "Posição",
  badgesTitle: "Desafios",
  badge: (month: string, game: string) => `Desafio de ${month}: ${game}`,
  monthLabel: (month: string) => {
    const [y, m] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("pt-BR", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, 1)));
  },
};

const en: typeof pt = {
  title: "Leaderboard and monthly challenge",
  description:
    "The community platinum leaderboard and the monthly platinum challenge on Platinador.",
  challenge: "Challenge of the month",
  challengeText:
    "Platinum this game before the end of the month to earn the badge on your profile. Applies to users with a public profile.",
  viewGuide: "View the guide",
  homeCardText:
    "Platinum it by the end of the month and earn a badge on your profile.",
  seeRanking: "Leaderboard",
  boardTitle: "Who has platinumed it",
  boardEmpty: "Nobody has platinumed this game yet. Be the first!",
  onTime: "On time",
  late: "After the deadline",
  noDate: "no date",
  noChallenge: "No challenge available this month.",
  rankingTitle: "Platinum leaderboard",
  platinums: (n: number) => `${n} ${n === 1 ? "platinum" : "platinums"}`,
  emptyRanking:
    "Nobody is on the leaderboard yet. Sign in with Steam and turn on your public profile to appear here.",
  goProfile: "Go to my profile",
  position: "Position",
  badgesTitle: "Challenges",
  badge: (month: string, game: string) => `${month} challenge: ${game}`,
  monthLabel: (month: string) => {
    const [y, m] = month.split("-").map(Number);
    return new Intl.DateTimeFormat("en", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, 1)));
  },
};

export const rankingText = (lang: Locale) => (lang === "pt" ? pt : en);
