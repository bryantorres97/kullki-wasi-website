import { expect, test, type Page } from "@playwright/test";

/**
 * Google Forms se sustituye por una página falsa: el formulario es real y recibe casos de
 * verdad, así que estas pruebas nunca deben llegar a él.
 */
async function stubForm(page: Page) {
  await page.route("https://docs.google.com/**", (route) => {
    const sent = route.request().url().includes("formResponse");
    return route.fulfill({
      contentType: "text/html",
      body: sent
        ? `<p>Se registró tu respuesta.</p><a href="/forms/viewform">Enviar otra respuesta</a>`
        : `<h1>Formulario</h1><a href="/forms/formResponse">Enviar</a>`,
    });
  });
}

test.describe("Quejas y reclamos", () => {
  test("muestra la guía y el formulario incrustado", async ({ page }) => {
    await stubForm(page);
    await page.goto("/quejas-reclamos");
    await expect(page.locator("h1:visible")).toHaveText("Quejas y Reclamos");
    await expect(page.getByText("Ten a la mano")).toBeVisible();
    const iframe = page.getByTitle("Formulario de quejas y reclamos");
    await expect(iframe).toHaveAttribute("src", /docs\.google\.com\/forms\/.+embedded=true/);
    await expect(
      page.frameLocator('iframe[title="Formulario de quejas y reclamos"]').getByRole("heading"),
    ).toHaveText("Formulario");
    await expect(page.getByText("Cargando el formulario")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Abrir en otra pestaña/ })).toHaveAttribute(
      "target",
      "_blank",
    );
  });

  test("tras enviar, encoge el iframe y explica qué sigue", async ({ page }) => {
    await stubForm(page);
    await page.goto("/quejas-reclamos");
    const form = page.frameLocator('iframe[title="Formulario de quejas y reclamos"]');
    const iframe = page.getByTitle("Formulario de quejas y reclamos");
    const confirmation = page.getByText("¿Ves el mensaje de confirmación?");

    await form.getByRole("link", { name: "Enviar", exact: true }).click();
    await expect(confirmation).toBeInViewport();
    expect((await iframe.boundingBox())!.height).toBeLessThan(500);

    await form.getByRole("link", { name: "Enviar otra respuesta" }).click();
    await expect(confirmation).toHaveCount(0);
    expect((await iframe.boundingBox())!.height).toBeGreaterThan(1500);
  });

  test("«Ir al formulario» lleva hasta él", async ({ page }) => {
    await stubForm(page);
    await page.goto("/quejas-reclamos");
    await page.getByRole("link", { name: "Ir al formulario" }).click();
    await expect(page.getByRole("heading", { name: "Cuéntanos qué pasó" })).toBeInViewport();
  });
});
