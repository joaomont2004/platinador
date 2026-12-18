/**
 * Preparação única da Cloudflare: garante o KV do cache do Next e grava o id
 * no wrangler.jsonc. Pode rodar de novo sem problema (reaproveita o KV que já
 * existir). Precisa de `npx wrangler login` antes.
 * Uso: npm run cf:setup
 */
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const BINDING = "NEXT_INC_CACHE_KV";
const CONFIG = new URL("../wrangler.jsonc", import.meta.url);

function wrangler(args) {
  const r = spawnSync("npx", ["wrangler", ...args], {
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (r.status !== 0) {
    console.error(r.stdout, r.stderr);
    throw new Error(`wrangler ${args.join(" ")} falhou`);
  }
  return r.stdout;
}

function findNamespace() {
  const out = wrangler(["kv", "namespace", "list"]);
  const start = out.search(/^\[/m); // pula o banner do wrangler
  const list = JSON.parse(out.slice(start));
  return list.find((n) => n.title?.endsWith(BINDING));
}

let ns = findNamespace();
if (ns) {
  console.log(`[cf-setup] KV já existe: ${ns.title} (${ns.id})`);
} else {
  console.log(`[cf-setup] criando KV ${BINDING}...`);
  wrangler(["kv", "namespace", "create", BINDING, "--update-config=false"]);
  ns = findNamespace();
  if (!ns)
    throw new Error("KV criado, mas não apareceu na lista. Rode de novo.");
}

const cfg = readFileSync(CONFIG, "utf8");
const entry = new RegExp(`\\{\\s*"binding":\\s*"${BINDING}"[^}]*\\}`);
if (!entry.test(cfg)) throw new Error(`Não achei ${BINDING} no wrangler.jsonc`);
writeFileSync(
  CONFIG,
  cfg.replace(entry, `{ "binding": "${BINDING}", "id": "${ns.id}" }`),
);
console.log(`[cf-setup] wrangler.jsonc atualizado com o id ${ns.id}`);
