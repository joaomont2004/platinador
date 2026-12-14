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
  APP_URL: z.url().default("http://localhost:3000"),
  STEAM_API_KEY: z
    .string()
    .regex(/^[0-9A-F]{32}$/i, "STEAM_API_KEY deve ter 32 caracteres hex"),
  DATABASE_URL: z
    .url()
    .refine(
      (u) => /^postgres(ql)?:\/\//.test(u),
      "DATABASE_URL deve ser postgres://",
    ),
  // Fase 1
  SESSION_SECRET: z.string().min(32).optional(),
  // Fase 2
  REDIS_URL: z.url().optional(),
  REDIS_TOKEN: z.string().min(1).optional(),
  // Fase 9
  SENTRY_DSN: z.url().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  source: Record<string, string | undefined>,
): ServerEnv {
  // Variáveis vazias (ex.: copiadas do .env.example) contam como ausentes.
  const cleaned = Object.fromEntries(
    Object.entries(source).filter(([, v]) => v !== undefined && v !== ""),
  );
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
