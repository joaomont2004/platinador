/**
 * Build para a Cloudflare. As páginas geradas no build (metadados, links
 * canônicos, sitemap) já levam o endereço do site, então o APP_URL precisa
 * existir aqui, e não só no Worker. Vem do wrangler.jsonc (ver site-url.mjs).
 */
import { spawnSync } from "node:child_process";
import { siteUrl } from "./site-url.mjs";

const APP_URL = siteUrl();
console.log(`[cf-build] APP_URL = ${APP_URL}`);
const r = spawnSync("npx", ["opennextjs-cloudflare", "build"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, APP_URL, CF_BUILD: "1" },
});
process.exit(r.status ?? 1);
