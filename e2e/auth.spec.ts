import { expect, test } from "@playwright/test";

test("área logada sem sessão manda para o login da Steam", async ({
  request,
}) => {
  for (const path of ["/pt/conta", "/pt/perfil", "/pt/editor"]) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(307);
    expect(res.headers().location, path).toContain("/auth/steam");
  }
});

test("/auth/steam redireciona para o OpenID da Steam com return_to próprio", async ({
  request,
  baseURL,
}) => {
  const res = await request.get("/auth/steam", { maxRedirects: 0 });
  const location = new URL(res.headers().location!);
  expect(location.origin).toBe("https://steamcommunity.com");
  expect(location.searchParams.get("openid.return_to")).toBe(
    `${baseURL}/auth/steam/callback`,
  );
});

test("callback adulterado é rejeitado sem criar sessão", async ({
  request,
}) => {
  const forged = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "id_res",
    "openid.claimed_id":
      "https://steamcommunity.com/openid/id/76561197960287930",
    "openid.identity": "https://steamcommunity.com/openid/id/76561197960287930",
    "openid.op_endpoint": "https://evil.example/openid/login",
  });
  const res = await request.get(`/auth/steam/callback?${forged}`, {
    maxRedirects: 0,
  });
  expect(res.status()).toBe(303);
  expect(res.headers().location).toContain("erro=");
  expect(res.headers()["set-cookie"] ?? "").not.toContain("plt_session");
});

test("API de progresso exige sessão e CSRF", async ({ request }) => {
  const get = await request.get("/api/progress?appId=367520");
  expect(await get.json()).toEqual({ loggedIn: false });
  const post = await request.post("/api/progress", {
    data: { itemId: 1, checked: true },
  });
  expect([401, 403]).toContain(post.status());
});
