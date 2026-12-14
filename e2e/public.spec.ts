import { expect, test } from "@playwright/test";

test("raiz redireciona para um idioma", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/(pt|en)$/);
});

test("páginas legais existem nos dois idiomas e estão no rodapé", async ({
  page,
}) => {
  for (const [lang, heading] of [
    ["pt", "Política de privacidade"],
    ["en", "Privacy policy"],
  ] as const) {
    await page.goto(`/${lang}/privacidade`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  }
  await page.goto("/pt");
  const footer = page.locator("footer");
  for (const name of ["Sobre", "Contato", "Privacidade", "Termos de uso"]) {
    await expect(footer.getByRole("link", { name })).toBeVisible();
  }
});

test("nenhum script de anúncio ou analytics antes do consentimento", async ({
  page,
}) => {
  const thirdParty: string[] = [];
  page.on("request", (r) => {
    if (/googlesyndication|googletagmanager|google-analytics/.test(r.url()))
      thirdParty.push(r.url());
  });
  await page.goto("/pt/jogos", { waitUntil: "networkidle" });
  await expect(
    page.getByRole("dialog", { name: "Cookies e anúncios" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Só essenciais" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await page.waitForTimeout(1500);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(thirdParty).toEqual([]);
});

test("cabeçalhos de segurança presentes", async ({ request }) => {
  const res = await request.get("/pt");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-powered-by"]).toBeUndefined();
});
