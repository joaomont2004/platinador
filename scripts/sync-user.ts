/**
 * Sincroniza a biblioteca de um usuário pelo SteamID64 (debug/suporte).
 * Uso: npm run steam:sync -- 7656119...
 */
import { config } from "dotenv";

config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const steamId = process.argv[2];
  if (!steamId || !/^\d{17}$/.test(steamId))
    throw new Error("informe um SteamID64");
  const { eq } = await import("drizzle-orm");
  const { db } = await import("../src/db");
  const { users } = await import("../src/db/schema");
  const { syncUserLibrary } = await import("../src/lib/sync/library");
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.steamId, BigInt(steamId)))
    .limit(1);
  if (!user)
    throw new Error("usuário não encontrado (precisa ter feito login)");
  // Ignora o cooldown no script.
  await db
    .update(users)
    .set({ steamSyncedAt: null })
    .where(eq(users.id, user.id));
  console.log(await syncUserLibrary(user.id));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
