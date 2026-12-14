/**
 * Configuração pública (vai para o navegador). Só valores não secretos.
 * NEXT_PUBLIC_* é embutido no build: mudar exige novo deploy.
 */
const adClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();

export const publicConfig = {
  /** ca-pub-XXXXXXXXXXXXXXXX; vazio = anúncios desligados (só espaço reservado). */
  adsenseClient:
    adClient && /^ca-pub-\d{10,20}$/.test(adClient) ? adClient : null,
  /** IDs numéricos dos blocos criados no AdSense. */
  adSlots: {
    sidebar: process.env.NEXT_PUBLIC_AD_SLOT_SIDEBAR?.trim() ?? "",
    inContent: process.env.NEXT_PUBLIC_AD_SLOT_IN_CONTENT?.trim() ?? "",
  },
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "contato@platinador.com",
};
