import type { Locale } from "./config";

export const overlayTexts = {
  pt: {
    fullGuide: "Guia completo",
    missable: "Perdíveis",
    link: "Modo overlay (Steam / Deck)",
    linkTitle:
      "Versão compacta para abrir com Shift+Tab no navegador da Steam ou no Steam Deck",
    title: (name: string) => `${name}: guia compacto (overlay)`,
  },
  en: {
    fullGuide: "Full guide",
    missable: "Missable",
    link: "Overlay mode (Steam / Deck)",
    linkTitle:
      "Compact version to open with Shift+Tab in the Steam browser or on the Steam Deck",
    title: (name: string) => `${name}: compact guide (overlay)`,
  },
} satisfies Record<Locale, unknown>;
