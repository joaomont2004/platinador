/**
 * Configuração pública (vai para o navegador). Só valores não secretos.
 * NEXT_PUBLIC_* é embutido no build: mudar exige novo deploy.
 */
const adClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

/** Modelo de link de afiliado: https://... com {q} no lugar do nome do jogo. */
const affiliate = (v: string | undefined) => {
  const t = v?.trim();
  return t && /^https:\/\/[^\s]+$/.test(t) && t.includes("{q}") ? t : null;
};

/** URL de apoio (Apoia.se, Catarse, Ko-fi...): só https://. */
const support = (v: string | undefined) => {
  const t = v?.trim();
  return t && /^https:\/\/[^\s]+$/.test(t) ? t : null;
};

export const publicConfig = {
  /** Link de apoio ao site; vazio = nada aparece. */
  supportUrl: support(process.env.NEXT_PUBLIC_SUPPORT_URL),
  /** ca-pub-XXXXXXXXXXXXXXXX; vazio = anúncios desligados (só espaço reservado). */
  adsenseClient:
    adClient && /^ca-pub-\d{10,20}$/.test(adClient) ? adClient : null,
  /** GA4 (G-XXXXXXX); vazio = sem analytics. Só carrega com consentimento. */
  gaId: gaId && /^G-[A-Z0-9]{4,20}$/.test(gaId) ? gaId : null,
  /** IDs numéricos dos blocos criados no AdSense. */
  adSlots: {
    sidebar: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR?.trim() ?? "",
    inContent: process.env.NEXT_PUBLIC_AD_SLOT_IN_CONTENT?.trim() ?? "",
  },
  /** E-mail público de contato; vazio = páginas legais apontam para /contato. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
  /** Lojas de keys com link de afiliado; loja sem modelo não aparece. */
  affiliates: [
    {
      store: "Humble",
      url: affiliate(process.env.NEXT_PUBLIC_AFFILIATE_HUMBLE),
    },
    {
      store: "Fanatical",
      url: affiliate(process.env.NEXT_PUBLIC_AFFILIATE_FANATICAL),
    },
    {
      store: "Green Man Gaming",
      url: affiliate(process.env.NEXT_PUBLIC_AFFILIATE_GMG),
    },
  ].filter((a): a is { store: string; url: string } => a.url !== null),
};
