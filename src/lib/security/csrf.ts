import { createHmac, timingSafeEqual } from "node:crypto";

export const CSRF_HEADER = "x-csrf-token";

/** Token CSRF amarrado à sessão (HMAC do id da sessão). */
export function csrfTokenFor(sessionId: string, secret: string): string {
  return createHmac("sha256", secret)
    .update(`csrf:${sessionId}`)
    .digest("base64url");
}

/**
 * Exige Origin igual ao do site (ou, sem Origin, Sec-Fetch-Site same-origin)
 * e o token CSRF da sessão no cabeçalho.
 */
export function checkCsrf(
  headers: Headers,
  opts: { sessionId: string; secret: string; allowedOrigin: string },
): boolean {
  const origin = headers.get("origin");
  if (origin) {
    if (origin !== opts.allowedOrigin) return false;
  } else if (headers.get("sec-fetch-site") !== "same-origin") {
    return false;
  }
  const given = Buffer.from(headers.get(CSRF_HEADER) ?? "");
  const expected = Buffer.from(csrfTokenFor(opts.sessionId, opts.secret));
  return given.length === expected.length && timingSafeEqual(given, expected);
}
