/**
 * Importa (ou atualiza) jogos pelo appId direto no banco do .env.local.
 * Uso: npm run steam:import -- 367520 [outro appId...]
 */
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const ids = process.argv.slice(2).map(Number).filter(Number.isInteger);
  if (!ids.length) throw new Error("informe ao menos um appId");
  const { importGame } = await import("../src/lib/games/import");
  const { refreshCommunityGuides } = await import("../src/lib/games/community");
  for (const appId of ids) {
    const r = await importGame(appId);
    console.log(
      `${r.created ? "criado" : "atualizado"}: ${r.name} (${appId}) · ${r.total} conquistas · status=${r.steamStatus}` +
        (r.added.length ? ` · novas: ${r.added.join(", ")}` : "") +
        (r.removed.length ? ` · removidas: ${r.removed.join(", ")}` : ""),
    );
    const guides = await refreshCommunityGuides(appId).catch(() => 0);
    console.log(`  guias da comunidade: ${guides}`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
