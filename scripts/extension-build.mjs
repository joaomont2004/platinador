/**
 * Gera a extensão em extension-dist/ apontando para o domínio do site
 * (vars.APP_URL do wrangler.jsonc, ou a variável APP_URL). A pasta extension/
 * continua apontando para platinador.vercel.app e serve para testes.
 * Uso: npm run ext:build  →  carregue/compacte a pasta extension-dist/.
 */
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { siteUrl } from "./site-url.mjs";

const SITE = siteUrl();
const OLD = "https://platinador.vercel.app";
const src = new URL("../extension/", import.meta.url);
const out = new URL("../extension-dist/", import.meta.url);

rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });
for (const f of ["background.js", "manifest.json"]) {
  const p = new URL(f, out);
  const text = readFileSync(p, "utf8");
  if (!text.includes(OLD)) throw new Error(`${f} não tem ${OLD} para trocar`);
  writeFileSync(p, text.replaceAll(OLD, SITE));
}
console.log(`[ext:build] extension-dist/ aponta para ${SITE}`);
