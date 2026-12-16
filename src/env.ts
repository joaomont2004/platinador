import { z } from "zod";

/**
 * Variáveis de ambiente do servidor, validadas com Zod.
 * Nunca importe este arquivo em componentes de client.
 * Algumas ficam opcionais até a fase em que passam a ser usadas.
 */
export const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  // URL pública do site, sem barra no final. Usada no return_to do login Steam.
  APP_URL: z
    .url()
    .transform((u) => u.replace(/\/+$/, ""))
    .default("http://localhost:3000"),
  STEAM_API_KEY: z
    .string()
    .regex(/^[0-9A-F]{32}$/i, "STEAM_API_KEY deve ter 32 caracteres hex"),
  DATABASE_URL: z
    .url()
    .refine(
      (u) => /^postgres(ql)?:\/\//.test(u),
      "DATABASE_URL deve ser postgres://",
    ),
  // Fase 1: assina o cookie de sessão
  SESSION_SECRET: z
    .string()
    .min(32, "SESSION_SECRET precisa de 32+ caracteres"),
  // Fase 2: Vercel Cron manda "Authorization: Bearer <CRON_SECRET>"
  CRON_SECRET: z.string().min(16).optional(),
  // Fase 2: Upstash Redis (REST URL + token)
  REDIS_URL: z.url().optional(),
  REDIS_TOKEN: z.string().min(1).optional(),
  // Bot de Discord (tudo desligado sem estas variáveis)
  DISCORD_PUBLIC_KEY: z
    .string()
    .regex(/^[0-9a-fA-F]{64}$/, "DISCORD_PUBLIC_KEY deve ter 64 caracteres hex")
    .optional(),
  DISCORD_APP_ID: z.string().min(1).optional(),
  DISCORD_BOT_TOKEN: z.string().min(1).optional(),
  DISCORD_WEBHOOK_URL: z
    .url()
    .refine(
      (u) => u.startsWith("https://discord.com/api/webhooks/"),
      "DISCORD_WEBHOOK_URL deve começar com https://discord.com/api/webhooks/",
    )
    .optional(),
  // Fase 9
  SENTRY_DSN: z.url().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Sem APP_URL explícito na Vercel: produção usa o domínio de produção do
 * projeto (ex.: platinador.vercel.app); previews usam a URL fixa do branch.
 * Antes a produção caía na URL do branch main, e o cookie de login ia para
 * outro domínio.
 */
function vercelUrl(e: Record<string, string | undefined>): string | undefined {
  const host =
    e.VERCEL_ENV === "production"
      ? e.VERCEL_PROJECT_PRODUCTION_URL || e.VERCEL_BRANCH_URL
      : e.VERCEL_BRANCH_URL;
  return host ? `https://${host}` : undefined;
}

export function parseServerEnv(
  source: Record<string, string | undefined>,
): ServerEnv {
  // Variáveis vazias (ex.: copiadas do .env.example) contam como ausentes.
  const cleaned: Record<string, string | undefined> = Object.fromEntries(
    Object.entries(source).filter(([, v]) => v !== undefined && v !== ""),
  );
  cleaned.APP_URL ??= vercelUrl(cleaned);
  const result = serverEnvSchema.safeParse(cleaned);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Variáveis de ambiente inválidas:\n${issues}`);
  }
  return result.data;
}

let cached: ServerEnv | undefined;

/** Lê e valida o ambiente uma vez; lança erro com a lista do que falta. */
export function env(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}

/**
 * Só a URL pública, sem exigir as demais variáveis (usada em metadata,
 * que também roda no build do CI sem segredos). Mesma regra do APP_URL acima.
 */
export function appUrl(): string {
  const raw =
    process.env.APP_URL || vercelUrl(process.env) || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
