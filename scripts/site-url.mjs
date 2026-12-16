/**
 * Endereço público do site fora da Vercel (Cloudflare, extensão). Fonte única:
 * "vars.APP_URL" no wrangler.jsonc. A variável de ambiente APP_URL, se
 * existir, vence (útil para testar no endereço workers.dev).
 */
import { readFileSync } from "node:fs";

export function siteUrl() {
  let url = process.env.APP_URL?.trim();
  if (!url) {
    const cfg = readFileSync(
      new URL("../wrangler.jsonc", import.meta.url),
      "utf8",
    );
    url = cfg.match(/"APP_URL"\s*:\s*"([^"]+)"/)?.[1];
  }
  if (!url) throw new Error('Falta "vars.APP_URL" no wrangler.jsonc.');
  url = url.replace(/\/+$/, "");
  const u = new URL(url);
  if (
    u.protocol !== "https:" ||
    u.pathname !== "/" ||
    /localhost|127\.0\.0\.1/.test(u.hostname)
  ) {
    throw new Error(
      `APP_URL inválida para produção: ${url} (use https://dominio, sem caminho)`,
    );
  }
  return url;
}
