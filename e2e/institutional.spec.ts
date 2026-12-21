import { expect, test, type Page } from "@playwright/test";
import { present } from "./present";

/** Chromium headless no trae visor de PDF: se declara para probar el flujo de escritorio. */
const withPdfViewer = (page: Page) =>
  page.addInitScript(() =>
    Object.defineProperty(navigator, "pdfViewerEnabled", { get: () => true }),
  );

test.describe("institucional", () => {
  test("Nosotros tiene su H1 y enlaza al resto de la cooperativa", async ({ page }) => {
    await page.goto("/nosotros");
    await expect(page.locator("h1:visible")).toHaveText("Nosotros");
    for (const name of [/Gobernanza/, /Responsabilidad social/, /Trabaja con nosotros/]) {
      await expect(page.locator("main").getByRole("link", { name }).first()).toBeVisible();
    }
  });

  test("Responsabilidad social y ambiental muestra sus dos bloques con video", async ({ page }) => {
    await page.goto("/nosotros/responsabilidad-social");
    await expect(page.locator("h1:visible")).toHaveText("Responsabilidad social y ambiental");
    await expect(page.getByRole("heading", { name: "Balance Social" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Prácticas Ambientales" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Reproducir/ })).toHaveCount(2);

    await page.getByRole("link", { name: /Conoce el Ahorro Ecológico/ }).click();
    await expect(page).toHaveURL(/\/productos\/ahorros\/ahorro-ecologico$/);
  });

  test("Transparencia no marca también el menú Nosotros", async ({ page, isMobile }) => {
    test.skip(isMobile, "el menú con estado activo es el de escritorio");
    await page.goto("/transparencia");
    const nosotros = page.getByRole("navigation", { name: "Principal" }).getByRole("button", {
      name: "Nosotros",
    });
    await expect(nosotros).not.toHaveAttribute("data-active", /.*/);
    await expect(page).toHaveTitle("Transparencia | COAC Kullki Wasi");
  });

  test("Trabaja con nosotros muestra vacantes o un estado vacío", async ({ page }) => {
    await page.goto("/nosotros/trabaja-con-nosotros");
    await expect(page.locator("#vacantes")).toBeVisible();
  });

  test("una categoría con subcategorías navega por períodos con visor", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "el visor integrado es solo de escritorio");
    await withPdfViewer(page);
    await page.goto("/transparencia");
    await page.locator("main a[href='/transparencia/balance-general']").last().click();
    await expect(page).toHaveURL(/\/transparencia\/balance-general$/);
    await expect(page.locator("h1:visible")).toHaveText("Balance general");

    // El más reciente abre solo; elegir otro año y período cambia el visor y la URL.
    await expect(page.locator("main iframe")).toHaveAttribute("title", "Marzo 2026");
    await page.getByRole("button", { name: "2025" }).click();
    await page
      .getByRole("navigation", { name: /Documentos de/ })
      .getByRole("link", { name: /Diciembre 2025/ })
      .click();
    await expect(page.locator("main iframe")).toHaveAttribute("title", "Diciembre 2025");
    await expect(page).toHaveURL(/\?doc=diciembre-2025$/);

    // El enlace compartido vuelve al mismo período.
    await page.reload();
    await expect(page.locator("main iframe")).toHaveAttribute("title", "Diciembre 2025");
  });

  test("una categoría de archivo directo lo abre en un diálogo", async ({ page, isMobile }) => {
    test.skip(isMobile, "el visor integrado es solo de escritorio");
    await withPdfViewer(page);
    await page.goto("/transparencia");
    const section = page.locator("section[aria-labelledby='documentos']");
    await section.getByRole("link", { name: /Costos financieros/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator("iframe")).toHaveAttribute("title", "Costos financieros");
    await expect(page).toHaveURL(/\/transparencia$/);
  });

  test("el buscador de Transparencia encuentra un período", async ({ page, isMobile }) => {
    test.skip(isMobile, "el visor integrado es solo de escritorio");
    await withPdfViewer(page);
    await page.goto("/transparencia");
    await page.getByRole("searchbox", { name: "Buscar en Transparencia" }).fill("notas marzo");
    await page
      .locator("section[aria-labelledby='documentos']")
      .getByRole("link", { name: /Notas explicativas/ })
      .click();
    await expect(page).toHaveURL(/\/transparencia\/estado-de-resultados\?doc=marzo-2026--2$/);
    await expect(page.locator("main iframe")).toHaveAttribute("title", "Notas explicativas");
  });

  test("en móvil cada período abre el PDF aparte, sin iframes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/transparencia/balance-general");
    await expect(page.getByRole("link", { name: /Marzo 2026/ })).toHaveAttribute(
      "target",
      "_blank",
    );
    await expect(page.locator("main iframe")).toHaveCount(0);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(390);
  });

  test("Gobernanza lleva el mensaje de gerencia y sus documentos", async ({ page }) => {
    await page.goto("/nosotros/gobernanza");
    await expect(page.getByRole("heading", { name: "Mensaje de la gerencia" })).toBeVisible();
    await page.getByRole("link", { name: /Consejo de Administración/ }).click();
    await expect(page).toHaveURL(/\/nosotros\/gobernanza\/consejo-de-administracion$/);
    await expect(page.getByRole("link", { name: /Reglamento interno/ })).toBeVisible();

    await page.goto("/nosotros");
    await expect(page.getByRole("heading", { name: "Mensaje de la gerencia" })).toHaveCount(0);
  });

  test("una categoría no se sirve desde la sección equivocada", async ({ page }) => {
    await page.goto("/transparencia/organigrama-institucional");
    await expect(page.locator("h1:visible")).not.toHaveText("Organigrama institucional");
  });

  test("Tasas y tarifas publica la tabla de créditos", async ({ page }) => {
    await page.goto("/transparencia");
    await page.getByRole("link", { name: /Tasas y tarifas vigentes/ }).click();
    await expect(page).toHaveURL(/\/transparencia\/tasas-y-tarifas$/);
    const table = page.getByRole("table").first();
    test.skip((await present(table)) === 0, "tasas no disponibles en el CMS");
    await expect(table.getByText(/\d+,\d{2} %/).first()).toBeVisible();
  });
});
