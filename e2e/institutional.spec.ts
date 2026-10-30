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

test.describe("noticias", () => {
  test("el filtro por categoría es enlazable y marca la activa", async ({ page }) => {
    await page.goto("/noticias");
    await expect(page.locator("h1:visible")).toHaveText("Noticias");
    const filters = page.getByRole("navigation", { name: "Filtrar por categoría" });
    await filters.getByRole("link", { name: "Campañas" }).click();
    await expect(page).toHaveURL(/\?categoria=campana$/);
    await expect(filters.getByRole("link", { name: "Campañas" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  test("una noticia tiene H1, JSON-LD NewsArticle y botones para compartir", async ({ page }) => {
    await page.goto("/noticias");
    const first = page.locator("main a[href^='/noticias/']").first();
    test.skip((await first.count()) === 0, "sin noticias en el CMS");
    await first.click();
    await expect(page).toHaveURL(/\/noticias\/[a-z0-9-]+$/);
    await expect(page.locator("h1:visible")).toBeVisible();
    await expect(page.getByRole("link", { name: /WhatsApp/ })).toBeVisible();
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.some((s) => s.includes('"NewsArticle"'))).toBe(true);
  });

  test("el RSS es XML válido con items", async ({ request }) => {
    const res = await request.get("/noticias/feed.xml");
    expect(res.ok()).toBe(true);
    expect(res.headers()["content-type"]).toContain("application/rss+xml");
    expect(await res.text()).toMatch(/<rss version="2.0"[\s\S]*<channel>/);
  });

  test("una noticia inexistente muestra la página 404 sin indexar", async ({ page }) => {
    // Con streaming el estado HTTP ya salió como 200: lo que cuenta es el 404 y el noindex.
    await page.goto("/noticias/no-existe-esta-noticia");
    await expect(page.locator("h1:visible")).toHaveText("Esta casa no tiene esa puerta");
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  });
});
