/**
 * Login via Steam OpenID 2.0 (sem dependências, funções puras e testáveis).
 *
 * A verificação só confia em valores fixos do servidor (endpoint da Steam e
 * return_to do próprio domínio) e na resposta de check_authentication
 * feita diretamente à Steam. Nada vindo da query é usado como URL.
 */

export const STEAM_OPENID_ENDPOINT = "https://steamcommunity.com/openid/login";
const OPENID_NS = "http://specs.openid.net/auth/2.0";
const IDENTIFIER_SELECT = "http://specs.openid.net/auth/2.0/identifier_select";
const CLAIMED_ID_RE = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/;
const REQUIRED_SIGNED = [
  "op_endpoint",
  "claimed_id",
  "identity",
  "return_to",
  "response_nonce",
  "assoc_handle",
];
/** Tolerância para o relógio do nonce (a Steam usa UTC). */
const NONCE_MAX_AGE_MS = 5 * 60 * 1000;
const NONCE_MAX_SKEW_MS = 60 * 1000;

export const callbackPath = "/auth/steam/callback";

export function returnToUrl(appUrl: string): string {
  return `${appUrl}${callbackPath}`;
}

/** URL para onde o usuário é mandado ao clicar em "Entrar com a Steam". */
export function buildLoginUrl(appUrl: string): string {
  const params = new URLSearchParams({
    "openid.ns": OPENID_NS,
    "openid.mode": "checkid_setup",
    "openid.return_to": returnToUrl(appUrl),
    "openid.realm": appUrl,
    "openid.identity": IDENTIFIER_SELECT,
    "openid.claimed_id": IDENTIFIER_SELECT,
  });
  return `${STEAM_OPENID_ENDPOINT}?${params}`;
}

export class OpenIdError extends Error {
  constructor(public readonly reason: string) {
    super(`Login Steam rejeitado: ${reason}`);
    this.name = "OpenIdError";
  }
}

export type VerifyDeps = {
  appUrl: string;
  /** Faz o POST de check_authentication (injetável nos testes). */
  fetch?: typeof fetch;
  now?: () => Date;
  /**
   * Marca o nonce como usado; deve devolver false se ele já tinha sido visto.
   * Só é chamado depois que a Steam confirmou a assinatura.
   */
  consumeNonce: (nonce: string) => Promise<boolean>;
};

function parseNonceTime(nonce: string): number {
  // Formato OpenID 2.0: 2026-12-14T15:00:00Z + sufixo opcional
  const m = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)/.exec(nonce);
  if (!m) throw new OpenIdError("nonce em formato inválido");
  const t = Date.parse(m[1]);
  if (Number.isNaN(t)) throw new OpenIdError("nonce em formato inválido");
  return t;
}

/**
 * Valida o retorno da Steam e devolve o SteamID64 autenticado.
 * Lança OpenIdError em qualquer inconsistência.
 */
export async function verifySteamCallback(
  query: URLSearchParams,
  deps: VerifyDeps,
): Promise<string> {
  const get = (k: string) => query.get(`openid.${k}`);
  const doFetch = deps.fetch ?? fetch;
  const now = (deps.now ?? (() => new Date()))().getTime();

  // Parâmetros repetidos são ambíguos: rejeita.
  for (const key of new Set(query.keys())) {
    if (key.startsWith("openid.") && query.getAll(key).length > 1) {
      throw new OpenIdError(`parâmetro repetido: ${key}`);
    }
  }

  if (get("ns") !== OPENID_NS) throw new OpenIdError("ns inválido");
  if (get("mode") !== "id_res") throw new OpenIdError("mode inválido");
  if (get("op_endpoint") !== STEAM_OPENID_ENDPOINT) {
    throw new OpenIdError("op_endpoint inválido");
  }
  if (get("return_to") !== returnToUrl(deps.appUrl)) {
    throw new OpenIdError("return_to inválido");
  }

  const claimedId = get("claimed_id") ?? "";
  const match = CLAIMED_ID_RE.exec(claimedId);
  if (!match) throw new OpenIdError("claimed_id inválido");
  if (get("identity") !== claimedId) throw new OpenIdError("identity difere");

  const signed = (get("signed") ?? "").split(",");
  for (const field of REQUIRED_SIGNED) {
    if (!signed.includes(field)) {
      throw new OpenIdError(`campo não assinado: ${field}`);
    }
  }
  if (!get("sig") || !get("assoc_handle")) {
    throw new OpenIdError("assinatura ausente");
  }

  const nonce = get("response_nonce") ?? "";
  const nonceTime = parseNonceTime(nonce);
  if (
    now - nonceTime > NONCE_MAX_AGE_MS ||
    nonceTime - now > NONCE_MAX_SKEW_MS
  ) {
    throw new OpenIdError("nonce expirado");
  }

  // Pede à própria Steam para confirmar a assinatura.
  const body = new URLSearchParams();
  for (const [k, v] of query) {
    if (k.startsWith("openid.")) body.set(k, v);
  }
  body.set("openid.mode", "check_authentication");

  let text: string;
  try {
    const res = await doFetch(STEAM_OPENID_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    text = await res.text();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new OpenIdError(`falha ao verificar com a Steam (${msg})`);
  }

  const lines = text.split("\n").map((l) => l.trim());
  if (!lines.includes("is_valid:true")) {
    throw new OpenIdError("Steam não confirmou a assinatura");
  }

  if (!(await deps.consumeNonce(nonce))) {
    throw new OpenIdError("nonce repetido");
  }

  return match[1];
}
