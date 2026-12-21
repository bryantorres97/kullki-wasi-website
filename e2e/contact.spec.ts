import { expect, test } from "@playwright/test";

/** No se envía ningún mensaje: quedaría guardado en el CMS. */
test.describe("Contacto", () => {
  test("ofrece teléfono, correo, matriz y agencias", async ({ page }) => {
    await page.goto("/contacto");
    const main = page.locator("main");
    await expect(page.locator("h1:visible")).toBeVisible();
    await expect(main.locator("a[href='tel:+59333731100']").first()).toBeVisible();
    await expect(main.locator("a[href^='mailto:']").first()).toBeVisible();
    await expect(main.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
      "href",
      /google\.[^/]+\/maps|maps\.app\.goo\.gl/,
    );
    await expect(main.getByRole("link", { name: "Todas las agencias" })).toBeVisible();
  });

  test("desde el simulador llega con la consulta escrita", async ({ page }) => {
    await page.goto("/simuladores?producto=consumo&monto=5000&plazo=24");
    await page.getByRole("link", { name: "Solicitar este crédito" }).click();
    await expect(page).toHaveURL(/\/contacto\?/);
    const form = page.getByRole("form", { name: "Escríbenos" });
    await expect(form.getByText(/Credi Consumo · .*5\.000.* · 24 meses/)).toBeVisible();
    await expect(form.getByLabel("Asunto")).toHaveValue(/Credi Consumo · .* · 24 meses/);
  });

  test("la inversión se consulta en días, no en meses", async ({ page }) => {
    await page.goto("/simuladores?tab=inversion&monto=10000&dias=181");
    await page.getByRole("link", { name: "Abrir mi inversión" }).click();
    await expect(page.getByLabel("Asunto")).toHaveValue(/Inversión a plazo fijo · .* · 181 días/);
  });

  test("no se envía sin aceptar la política de privacidad", async ({ page }) => {
    await page.goto("/contacto");
    const form = page.getByRole("form", { name: "Escríbenos" });
    await form.getByLabel("Nombre completo").fill("Prueba");
    await form.getByLabel("Correo electrónico").fill("prueba@example.com");
    await form.getByLabel("Mensaje").fill("Prueba");
    await form.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(form.getByRole("button", { name: "Enviar mensaje" })).toBeEnabled();
    expect(await form.evaluate((f: HTMLFormElement) => f.checkValidity())).toBe(false);
  });
});

test.describe("Preguntas frecuentes y legal", () => {
  test("preguntas frecuentes siempre ofrece otra forma de resolver la duda", async ({ page }) => {
    await page.goto("/preguntas-frecuentes");
    const main = page.locator("main");
    await expect(page.locator("h1:visible")).toHaveText("Preguntas frecuentes");
    await expect(main.getByRole("link", { name: "Escríbenos" })).toHaveAttribute(
      "href",
      "/contacto",
    );
  });

  for (const path of ["/legal/privacidad", "/legal/terminos"]) {
    test(`${path} no muestra texto provisional`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("h1:visible")).toBeVisible();
      await expect(page.locator("main")).not.toContainText("TODO-CONTENIDO");
    });
  }

  test("en móvil no hay desborde horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const path of ["/contacto", "/preguntas-frecuentes", "/legal/privacidad"]) {
      await page.goto(path);
      await expect(page.locator("h1:visible")).toBeVisible();
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width, path).toBeLessThanOrEqual(375);
    }
  });
});
