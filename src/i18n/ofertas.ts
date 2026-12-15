import type { Locale } from "./config";

const text = {
  pt: {
    title: "Ofertas dos jogos com guia",
    description:
      "Jogos com guia de platina que estão em promoção na Steam, do maior desconto para o menor.",
    empty: "Nenhum jogo com guia está em promoção agora. Volte em breve!",
    note: "Preços da Steam Brasil, atualizados a cada poucas horas.",
    viewOnSteam: "Ver na Steam",
    viewGuide: "Ver guia",
    buyElsewhere: "Também em:",
    affiliateNote:
      "Links de afiliado: se você comprar por eles, o site ganha uma comissão sem custo extra para você.",
    dealBadge: (pct: number, price: string) =>
      `Em promoção na Steam: -${pct}% (${price})`,
  },
  en: {
    title: "Deals on games with guides",
    description:
      "Games with a platinum guide that are on sale on Steam, from biggest discount to smallest.",
    empty: "No game with a guide is on sale right now. Check back soon!",
    note: "Steam Brazil prices, refreshed every few hours.",
    viewOnSteam: "View on Steam",
    viewGuide: "View guide",
    buyElsewhere: "Also at:",
    affiliateNote:
      "Affiliate links: if you buy through them, the site earns a commission at no extra cost to you.",
    dealBadge: (pct: number, price: string) =>
      `On sale on Steam: -${pct}% (${price})`,
  },
};

export const ofertasText = (lang: Locale) => text[lang];
