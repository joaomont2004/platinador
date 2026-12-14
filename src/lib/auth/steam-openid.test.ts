import { describe, expect, it, vi } from "vitest";
import {
  buildLoginUrl,
  OpenIdError,
  STEAM_OPENID_ENDPOINT,
  verifySteamCallback,
} from "./steam-openid";

const APP = "https://platinador.com";
const STEAM_ID = "76561197960287930";
const NOW = new Date("2026-12-14T15:00:00Z");

function validQuery(overrides: Record<string, string | null> = {}) {
  const base: Record<string, string> = {
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "id_res",
    "openid.op_endpoint": STEAM_OPENID_ENDPOINT,
    "openid.claimed_id": `https://steamcommunity.com/openid/id/${STEAM_ID}`,
    "openid.identity": `https://steamcommunity.com/openid/id/${STEAM_ID}`,
    "openid.return_to": `${APP}/auth/steam/callback`,
    "openid.response_nonce": "2026-12-14T14:59:30ZabcDEF",
    "openid.assoc_handle": "1234567890",
    "openid.signed":
      "signed,op_endpoint,claimed_id,identity,return_to,response_nonce,assoc_handle",
    "openid.sig": "c2lnbmF0dXJl",
  };
  for (const [k, v] of Object.entries(overrides)) {
    if (v === null) delete base[k];
    else base[k] = v;
  }
  return new URLSearchParams(base);
}

function steamReplies(body: string) {
  return vi.fn<typeof fetch>(async () => new Response(body, { status: 200 }));
}

function deps(
  fetchImpl = steamReplies(
    "ns:http://specs.openid.net/auth/2.0\nis_valid:true\n",
  ),
) {
  const seen = new Set<string>();
  return {
    appUrl: APP,
    fetch: fetchImpl,
    now: () => NOW,
    consumeNonce: async (n: string) =>
      seen.has(n) ? false : (seen.add(n), true),
  };
}

describe("buildLoginUrl", () => {
  it("usa return_to e realm fixos do nosso domínio", () => {
    const url = new URL(buildLoginUrl(APP));
    expect(url.origin + url.pathname).toBe(STEAM_OPENID_ENDPOINT);
    expect(url.searchParams.get("openid.return_to")).toBe(
      `${APP}/auth/steam/callback`,
    );
    expect(url.searchParams.get("openid.realm")).toBe(APP);
  });
});

describe("verifySteamCallback", () => {
  it("aceita um retorno válido confirmado pela Steam", async () => {
    const d = deps();
    await expect(verifySteamCallback(validQuery(), d)).resolves.toBe(STEAM_ID);
    const [url, init] = d.fetch.mock.calls[0];
    expect(url).toBe(STEAM_OPENID_ENDPOINT);
    const body = init?.body as URLSearchParams;
    expect(body.get("openid.mode")).toBe("check_authentication");
    expect(body.get("openid.sig")).toBe("c2lnbmF0dXJl");
  });

  it("rejeita quando a Steam diz is_valid:false (parâmetros adulterados)", async () => {
    const d = deps(
      steamReplies("ns:http://specs.openid.net/auth/2.0\nis_valid:false\n"),
    );
    const q = validQuery({
      "openid.claimed_id":
        "https://steamcommunity.com/openid/id/76561198000000000",
      "openid.identity":
        "https://steamcommunity.com/openid/id/76561198000000000",
    });
    await expect(verifySteamCallback(q, d)).rejects.toThrow(OpenIdError);
  });

  it("não confia em 'is_valid:true' no meio de outra linha", async () => {
    const d = deps(steamReplies("x:is_valid:true\nis_valid:false\n"));
    await expect(verifySteamCallback(validQuery(), d)).rejects.toThrow(
      /assinatura/,
    );
  });

  it.each([
    [
      "return_to de outro domínio",
      { "openid.return_to": "https://evil.com/auth/steam/callback" },
    ],
    [
      "op_endpoint falso",
      { "openid.op_endpoint": "https://evil.com/openid/login" },
    ],
    [
      "claimed_id fora do padrão",
      { "openid.claimed_id": "https://evil.com/openid/id/76561197960287930" },
    ],
    [
      "claimed_id com http",
      {
        "openid.claimed_id": `http://steamcommunity.com/openid/id/${STEAM_ID}`,
      },
    ],
    [
      "identity diferente",
      {
        "openid.identity":
          "https://steamcommunity.com/openid/id/76561198000000000",
      },
    ],
    ["mode errado", { "openid.mode": "cancel" }],
    ["sem assinatura", { "openid.sig": null }],
    [
      "claimed_id não assinado",
      {
        "openid.signed":
          "op_endpoint,identity,return_to,response_nonce,assoc_handle",
      },
    ],
    ["nonce velho", { "openid.response_nonce": "2026-12-14T14:00:00Zabc" }],
    ["nonce inválido", { "openid.response_nonce": "abc" }],
  ])("rejeita %s sem consultar a Steam", async (_name, override) => {
    const d = deps();
    await expect(verifySteamCallback(validQuery(override), d)).rejects.toThrow(
      OpenIdError,
    );
    expect(d.fetch).not.toHaveBeenCalled();
  });

  it("rejeita parâmetro duplicado", async () => {
    const q = validQuery();
    q.append(
      "openid.claimed_id",
      "https://steamcommunity.com/openid/id/76561198000000000",
    );
    const d = deps();
    await expect(verifySteamCallback(q, d)).rejects.toThrow(/repetido/);
  });

  it("rejeita nonce repetido (replay)", async () => {
    const d = deps();
    await verifySteamCallback(validQuery(), d);
    await expect(verifySteamCallback(validQuery(), d)).rejects.toThrow(
      /nonce repetido/,
    );
  });

  it("rejeita se a Steam não responde", async () => {
    const d = deps(
      vi.fn<typeof fetch>(async () => {
        throw new Error("timeout");
      }),
    );
    await expect(verifySteamCallback(validQuery(), d)).rejects.toThrow(
      /verificar/,
    );
  });
});
