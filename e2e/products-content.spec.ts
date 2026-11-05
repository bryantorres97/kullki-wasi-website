import { expect, test } from "@playwright/test";

test.describe("contenido de productos y servicios", () => {
  test("una cuenta muestra sus montos de apertura y requisitos por tipo de persona", async ({
    page,
  }) => {
    await page.goto("/productos/ahorros/ahorro-a-la-vista");
    await expect(page.getByText("Apertura, personas naturales")).toBeVisible();
    await expect(page.getByRole("button", { name: "Personas jurídicas" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Costo de mantenimiento" })).toHaveCount(0);
  });

  test("un crédito sin tasa publicada tiene ficha, pero no se ofrece en el simulador", async ({
    page,
  }) => {
    await page.goto("/productos/creditos");
    await expect(page.getByRole("heading", { name: "Credi Auto" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Simular Credi Auto/ })).toHaveCount(0);

    await page.getByRole("link", { name: /Ver detalle de Credi Auto/ }).click();
    await expect(page.locator("h1:visible")).toHaveText("Credi Auto");
    await expect(page.getByText("Hasta 80 %")).toBeVisible();
  });

  test("Servicios lleva del índice al bloque de pagos institucionales", async ({ page }) => {
    await page.goto("/productos/servicios");
    await page
      .getByRole("link", { name: /SUPA, ANT, IESS y otros pagos/ })
      .first()
      .click();
    await expect(page).toHaveURL(/#pagos-institucionales$/);
    await expect(page.getByText("Bono de Desarrollo Humano").first()).toBeVisible();
    await expect(page.getByRole("img", { name: "Western Union" })).toBeVisible();
    await expect(page.getByRole("img", { name: "Red de Servicios Facilito" })).toBeVisible();
  });
});
