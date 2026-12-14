/**
 * Aplica as migrações de ./drizzle pelo driver HTTP do Neon (funciona atrás
 * de proxies que bloqueiam WebSocket, ao contrário do drizzle-kit migrate).
 * Uso: npm run db:migrate
 */
import { neon } from "@neondatabase/serverless";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL ausente");
  await migrate(drizzle({ client: neon(url) }), {
    migrationsFolder: "./drizzle",
  });
  console.log("migrações aplicadas");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
