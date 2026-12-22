import { expect, test } from "@playwright/test";
import { present } from "./present";

test.describe("productos", () => {
  test("el filtro por público es enlazable y reduce el catálogo", async ({ page }) => {
    await page.goto("/productos");
    const cards = page.locator("main article");
    const all = await present(cards);
    test.skip(all === 0, "catálogo vacío en el CMS");

    await page.getByRole("link", { name: "Niños y jóvenes" }).click();
    await expect(page).toHaveURL(/\?para=ninos$/);
    await expect(page.getByRole("link", { name: "Niños y jóvenes" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect.poll(() => cards.count()).toBeLessThan(all);
  });

  test("la matriz de inversión enlaza cada tasa al simulador", async ({ page }) => {
    await page.goto("/productos/inversiones");
    const table = page.getByRole("region", { name: /Tasas nominales anuales de depósitos/ });
    test.skip((await present(table)) === 0, "tasas no disponibles en el CMS");
    const first = table.getByRole("link").first();
    await expect(first).toHaveAttribute("href", /\/simuladores\?tab=inversion&monto=\d+&dias=\d+/);
    await first.focus();
    await expect(page.getByText(/· \d+ – \d+ días ·/).first()).toBeVisible();
  });

  test("una ficha tiene su H1, el JSON-LD del producto y la acción principal", async ({ page }) => {
    await page.goto("/productos/creditos");
    const detail = page.getByRole("link", { name: /^Ver detalle de / }).first();
    test.skip((await present(detail)) === 0, "sin créditos en el CMS");
    await detail.click();
    await page.waitForURL(/\/productos\/creditos\/[^/]+$/);
    await expect(page.locator("h1:visible")).toHaveCount(1);
    // `hasText` no mira dentro de <script>: se lee el contenido directamente.
    await expect
      .poll(() =>
        page
          .locator('script[type="application/ld+json"]')
          .evaluateAll((els) => els.some((el) => el.textContent?.includes('"LoanOrCredit"'))),
      )
      .toBe(true);
    await expect(
      page.getByRole("complementary", { name: "Acciones" }).getByRole("link").first(),
    ).toBeVisible();
  });

  test("un slug inexistente muestra la página 404 sin indexar", async ({ page }) => {
    await page.goto("/productos/creditos/no-existe");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Esta casa no tiene esa puerta",
    );
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await expect(page.locator('meta[name="robots"][content^="index"]')).toHaveCount(0);
  });
});
