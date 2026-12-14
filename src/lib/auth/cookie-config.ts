/** Configuração do cookie de sessão (sem dependências: usada também no proxy). */

const isProd = process.env.NODE_ENV === "production";

// O prefixo __Host- obriga Secure, Path=/ e proíbe Domain (só em HTTPS).
export const SESSION_COOKIE = isProd ? "__Host-plt_session" : "plt_session";

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
/** Renova no banco quando faltar menos que isso para expirar. */
export const SESSION_RENEW_BEFORE_MS = 15 * 24 * 60 * 60 * 1000;

export const sessionCookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_TTL_MS / 1000,
};
