import * as Sentry from "@sentry/nextjs";

export async function register() {
  // Valida as variáveis na inicialização do servidor (falha cedo se faltar algo).
  if (
    process.env.NEXT_RUNTIME === "nodejs" &&
    process.env.SKIP_ENV_VALIDATION !== "1"
  ) {
    const { env } = await import("@/env");
    env();
  }
  // Sentry só liga com SENTRY_DSN (servidor e edge).
  const dsn = process.env.SENTRY_DSN;
  if (dsn) {
    Sentry.init({
      dsn,
      environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
      tracesSampleRate: 0,
      // sem IP, cookies, headers, corpo ou query de usuário
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
      },
      beforeSend: scrub,
    });
  }
}

/** Remove cookies, headers de autorização e query strings dos eventos. */
function scrub<T extends Sentry.ErrorEvent>(event: T): T {
  if (event.request) {
    delete event.request.cookies;
    delete event.request.headers;
    delete event.request.query_string;
    if (event.request.url) event.request.url = event.request.url.split("?")[0];
  }
  return event;
}

export const onRequestError = Sentry.captureRequestError;
