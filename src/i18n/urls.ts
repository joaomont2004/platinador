import { env } from "@/env";
import { locales, type Locale } from "./config";

/** Caminho com o prefixo de idioma: path("/jogo/x", "en") → "/en/jogo/x". */
export function localePath(locale: Locale, path = ""): string {
  return `/${locale}${path === "/" ? "" : path}`;
}

/** canonical + hreflang (incluindo x-default) para generateMetadata. */
export function alternates(locale: Locale, path = "") {
  const base = env().APP_URL;
  return {
    canonical: `${base}${localePath(locale, path)}`,
    languages: {
      ...Object.fromEntries(
        locales.map((l) => [
          l === "pt" ? "pt-BR" : l,
          `${base}${localePath(l, path)}`,
        ]),
      ),
      "x-default": `${base}${localePath("pt", path)}`,
    },
  };
}
