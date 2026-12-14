/**
 * Build da Vercel. Em produção aplica as migrações antes do build, para o
 * banco nunca ser migrado à mão. Previews não migram (podem dividir o banco).
 */
import { execSync } from "node:child_process";

const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (process.env.VERCEL_ENV === "production") {
  console.log("[vercel-build] produção: aplicando migrações");
  run("npx tsx scripts/migrate.ts");
}
run("npx next build");
