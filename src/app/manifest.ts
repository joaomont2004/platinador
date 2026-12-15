import type { MetadataRoute } from "next";

/** PWA: "Adicionar à tela inicial" no celular, com o tema Brasa e Ouro. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Platinador — guias de platina da Steam",
    short_name: "Platinador",
    description:
      "Roadmaps, checklists e progresso real das suas conquistas da Steam.",
    start_url: "/pt",
    scope: "/",
    display: "standalone",
    background_color: "#12100E",
    theme_color: "#12100E",
    lang: "pt-BR",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
