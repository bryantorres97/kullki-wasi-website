import { expect, test } from "@playwright/test";

test.describe("institucional", () => {
  test("Nosotros tiene su H1 y enlaza al resto de la cooperativa", async ({ page }) => {
    await page.goto("/nosotros");
    await expect(page.locator("h1:visible")).toHaveText("Nosotros");
    for (const name of [/Gobernanza/, /Responsabilidad social/, /Trabaja con nosotros/]) {
      await expect(page.locator("main").getByRole("link", { name }).first()).toBeVisible();
    }
  });

  test("Trabaja con nosotros muestra vacantes o un estado vacío", async ({ page }) => {
    await page.goto("/nosotros/trabaja-con-nosotros");
    await expect(page.locator("#vacantes")).toBeVisible();
  });

  test("cualquier categoría de transparencia está a un clic", async ({ page }) => {
    await page.goto("/transparencia");
    const grid = page.getByRole("heading", { name: "Información pública por categoría" });
    test.skip((await grid.count()) === 0, "sin categorías en el CMS");

    const card = page
      .locator("main a[href^='/transparencia/']")
      .filter({ hasText: "Estados financieros" })
      .first();
    await card.click();
    await expect(page).toHaveURL(/\/transparencia\/estados-financieros$/);
    await expect(page.locator("h1:visible")).toHaveText("Estados financieros");
  });

  test("Tasas y tarifas publica la tabla de créditos", async ({ page }) => {
    await page.goto("/transparencia");
    await page.getByRole("link", { name: /Tasas y tarifas vigentes/ }).click();
    await expect(page).toHaveURL(/\/transparencia\/tasas-y-tarifas$/);
    const table = page.getByRole("table").first();
    test.skip((await table.count()) === 0, "tasas no disponibles en el CMS");
    await expect(table.getByText(/\d+,\d{2} %/).first()).toBeVisible();
  });
});
