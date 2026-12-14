import { expect, test } from "@playwright/test";

// Usa o Hollow Knight (rascunho com itens de teste no banco de desenvolvimento).
test("visitante marca item e o progresso fica no navegador", async ({
  page,
}) => {
  await page.goto("/pt/jogo/hollow-knight", { waitUntil: "networkidle" });
  // O primeiro checkbox é o filtro "esconder marcados"; os itens vêm em <li>.
  const item = () => page.locator("li input[type=checkbox]").first();
  test.skip((await item().count()) === 0, "jogo sem itens no banco");
  await expect(item()).toBeEnabled();
  await item().check();
  await page.reload({ waitUntil: "networkidle" });
  await expect(item()).toBeChecked();
  await item().uncheck();
  await page.reload({ waitUntil: "networkidle" });
  await expect(item()).not.toBeChecked();
});
