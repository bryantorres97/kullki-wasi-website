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

  test("el mapa pinta las agencias y se sincroniza con las fichas", async ({ page }) => {
    await page.goto("/agencias");
    const markers = page.locator(".leaflet-marker-icon");
    await expect(markers.first()).toBeAttached();
    // Los pines que se tocan se agrupan: cada círculo cuenta sus agencias.
    await expect
      .poll(() =>
        markers.evaluateAll((els) =>
          els.reduce(
            (sum, el) => sum + Number(el.querySelector(".kw-cluster")?.textContent ?? 1),
            0,
          ),
        ),
      )
      .toBe(24);
    // CARTO responde 200 con una marca de agua si falta la clave: un error no lo delataría.
    await expect(page.locator(".leaflet-tile").first()).toHaveAttribute(
      "src",
      /tile\.openstreetmap\.org/,
    );

    await page.getByRole("button", { name: /Ver en el mapa\s+de Agencia Baños/ }).click();
    const chosen = page.getByRole("complementary", { name: "Agencia elegida: Agencia Baños" });
    await expect(chosen).toBeVisible();
    await expect(chosen.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
      "target",
      "_blank",
    );
    await expect(page.locator(".kw-pin--selected")).toHaveCount(1);

    await page
      .getByRole("group", { name: "Región" })
      .getByRole("button", { name: "Galápagos" })
      .click();
    await expect(markers).toHaveCount(1);
  });

  test("las fichas se ven en cuadrícula o lista y la elección se recuerda", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/agencias");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const layout = page.getByRole("group", { name: "Mostrar como" });
    await expect(layout.getByRole("button", { name: "Cuadrícula" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await layout.getByRole("button", { name: "Lista" }).click();
    await page.reload();
    await expect(layout.getByRole("button", { name: "Lista" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.locator("#lista-agencias")).toBeVisible();
  });
});
