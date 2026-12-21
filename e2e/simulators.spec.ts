import { expect, test, type Page } from "@playwright/test";
import { present } from "./present";

/** La cuota anunciada (región `aria-live`), p. ej. «Cuota mensual: USD 246,84». */
const payment = (page: Page) =>
  page.locator("[aria-live=polite]").filter({ hasText: /cuota/i }).first();

async function skipIfUnavailable(page: Page) {
  const unavailable = await page.getByText("Simulador temporalmente no disponible").count();
  test.skip(unavailable > 0, "tasas no disponibles en el CMS");
}

test.describe("simuladores", () => {
  test("cambiar el monto actualiza la cuota y la URL", async ({ page }) => {
    await page.goto("/simuladores?producto=consumo&monto=5000&plazo=24");
    await skipIfUnavailable(page);
    await expect(payment(page)).toContainText(/USD/);
    const before = await payment(page).textContent();

    const amount = page.getByRole("textbox", { name: "Monto" });
    await amount.fill("10000");
    await amount.blur();
    await expect(payment(page)).not.toHaveText(before!);
    await expect(page).toHaveURL(/monto=10000/);

    // El deslizador por teclado también recalcula.
    const before2 = await payment(page).textContent();
    await page.getByRole("slider", { name: "Plazo" }).press("ArrowRight");
    await expect(payment(page)).not.toHaveText(before2!);
    await expect(page).toHaveURL(/plazo=25/);
  });

  test("el enlace desde una ficha de crédito prellena el formulario", async ({ page }) => {
    await page.goto("/productos/creditos");
    const link = page.locator('main a[href^="/simuladores?producto="]').first();
    test.skip((await present(link)) === 0, "sin créditos simulables en el CMS");
    const href = (await link.getAttribute("href"))!;
    const params = new URL(href, "http://x").searchParams;
    await page.goto(href);
    await skipIfUnavailable(page);

    if (params.get("monto")) {
      const formatted = Number(params.get("monto")).toLocaleString("es-EC");
      await expect(page.getByRole("textbox", { name: "Monto" })).toHaveValue(formatted);
    }
    if (params.get("plazo")) {
      await expect(page.getByRole("textbox", { name: "Plazo" })).toHaveValue(params.get("plazo")!);
    }
  });

  test("la pestaña de inversión aplica la tasa de la matriz", async ({ page }) => {
    await page.goto("/simuladores?tab=inversion&monto=10000&dias=181");
    await skipIfUnavailable(page);
    await expect(page.getByRole("tab", { name: /Inversión/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("[aria-live=polite]").filter({ hasText: /Recibirás/ })).toContainText(
      /USD/,
    );
    const pressed = page.locator("button[aria-pressed=true]");
    await expect(pressed).toHaveCount(1);

    // Elegir otra celda cambia el plazo en el formulario y en la URL.
    await page.getByRole("button", { pressed: false }).filter({ hasText: "%" }).first().click();
    await expect(page).toHaveURL(/dias=31/);
  });

  test("al imprimir sale la tabla completa y no el formulario", async ({ page }) => {
    await page.goto("/simuladores?producto=consumo&monto=5000&plazo=36");
    await skipIfUnavailable(page);
    await expect(payment(page)).toContainText(/USD/);
    await page.emulateMedia({ media: "print" });

    const table = page.locator("table:visible");
    await expect(table).toHaveCount(1);
    await expect(table.locator("tbody tr")).toHaveCount(36);
    await expect(page.getByRole("form", { name: "Datos del crédito" })).toBeHidden();
    await expect(page.locator("header").first()).toBeHidden();
  });
});
