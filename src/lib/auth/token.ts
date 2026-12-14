import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/** Token aleatório de sessão (256 bits), novo a cada login. */
export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * O banco guarda só o hash do token: um vazamento do banco não entrega
 * sessões válidas.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function hmac(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

/** Valor do cookie: `<token>.<hmac>`. */
export function signToken(token: string, secret: string): string {
  return `${token}.${hmac(token, secret)}`;
}

/** Devolve o token se a assinatura confere; senão null. */
export function verifySignedToken(
  value: string | undefined,
  secret: string,
): string | null {
  if (!value) return null;
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return null;
  const token = value.slice(0, dot);
  const given = Buffer.from(value.slice(dot + 1));
  const expected = Buffer.from(hmac(token, secret));
  if (given.length !== expected.length) return null;
  return timingSafeEqual(given, expected) ? token : null;
}
