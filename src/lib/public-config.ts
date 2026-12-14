/**
 * Configuração pública (vai para o navegador). Só valores não secretos.
 * NEXT_PUBLIC_* é embutido no build: mudar exige novo deploy.
 */
const adClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const gaId = process.env.NEXT_PUBLIC_GA_ID?.trim();

export const publicConfig = {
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
};
