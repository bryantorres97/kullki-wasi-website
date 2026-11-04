import { expect, test } from "@playwright/test";

test.describe("Agencias", () => {
  test("filtra por región, provincia y texto", async ({ page }) => {
    await page.goto("/agencias");
    const status = page.getByRole("status").filter({ hasText: /agencia/ });
    await expect(status).toHaveText("24 agencias");

    await page
      .getByRole("group", { name: "Región" })
      .getByRole("button", { name: "Costa" })
      .click();
    await expect(status).toHaveText("3 agencias con estos filtros");
    await expect(page.getByRole("heading", { name: "Agencia Durán" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Agencia Riobamba" })).toHaveCount(0);

    await page.getByRole("button", { name: "Limpiar filtros" }).click();
    await page.getByRole("searchbox", { name: "Buscar" }).fill("banos");
    await expect(status).toHaveText("1 agencia con estos filtros");
    await expect(page.getByRole("heading", { name: "Agencia Baños" })).toBeVisible();

    await page.getByRole("searchbox", { name: "Buscar" }).fill("");
    await page.getByLabel("Provincia").click();
    await page.getByRole("option", { name: "Napo" }).click();
    await expect(status).toHaveText("1 agencia con estos filtros");
    await expect(page.getByRole("heading", { name: "Agencia Tena" })).toBeVisible();
  });

  test("cada agencia enlaza a Google Maps con sus coordenadas", async ({ page }) => {
    await page.goto("/agencias");
    const links = page
      .locator("#lista-agencias")
      .getByRole("link", { name: /Abrir en Google Maps/ });
    await expect(links).toHaveCount(24);
    await expect(links.first()).toHaveAttribute(
      "href",
      /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=-?\d/,
    );
    await expect(links.first()).toHaveAttribute("target", "_blank");
  });

  test("el mapa pinta las agencias y se sincroniza con la lista", async ({ page }) => {
    await page.goto("/agencias");
    const pins = page.locator(".leaflet-marker-icon");
    await expect(pins).toHaveCount(24);
    // CARTO responde 200 con una marca de agua si falta la clave: un error no lo delataría.
    await expect(page.locator(".leaflet-tile").first()).toHaveAttribute(
      "src",
      /tile\.openstreetmap\.org/,
    );

    await page.getByRole("button", { name: /Ver en el mapa\s+de Agencia Baños/ }).click();
    const popup = page.locator(".leaflet-popup");
    await expect(popup).toContainText("Agencia Baños");
    await expect(popup.getByRole("link", { name: /Google Maps/ })).toBeVisible();

    await page
      .getByRole("group", { name: "Región" })
      .getByRole("button", { name: "Galápagos" })
      .click();
    await expect(pins).toHaveCount(1);
  });

  test("en móvil alterna entre lista y mapa", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/agencias");
    await expect(page.locator("#lista-agencias")).toBeVisible();
    await page.getByRole("group", { name: "Vista" }).getByRole("button", { name: "Mapa" }).click();
    await expect(page.locator("#lista-agencias")).toBeHidden();
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await expect(page.locator(".leaflet-marker-icon").first()).toBeAttached();
  });
});
