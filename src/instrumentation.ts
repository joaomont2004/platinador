import {
  initServerSentry,
  onRequestError,
} from "@/lib/observability/sentry-server";

export async function register() {
  // Valida as variáveis na inicialização do servidor (falha cedo se faltar algo).
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.SKIP_ENV_VALIDATION !== "1"
  ) {
    const { env } = await import("@/env");
    env();
  }
  initServerSentry();
}

export { onRequestError };
