import { expect, test } from "@playwright/test";

const BANKING = "https://online.kullkiwasi.com.ec/";

test.describe("Kullki Online", () => {
  test("el botón del header abre la banca web en otra pestaña", async ({ page, isMobile }) => {
    test.skip(isMobile, "en móvil está dentro del menú");
    await page.goto("/");
    const link = page.getByRole("banner").getByRole("link", { name: /Kullki Online/ });
    await expect(link).toHaveAttribute("href", BANKING);
    await expect(link).toHaveAttribute("target", "_blank");
  });

  test("el menú Servicios lleva a la página informativa", async ({ page, isMobile }) => {
    test.skip(isMobile, "el menú desplegable es el de escritorio");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("button", { name: "Servicios" }).click();
    await nav.getByRole("link", { name: "Kullki Online" }).click();
    await expect(page).toHaveURL(/\/kullki-online$/);
    await expect(page.locator("h1:visible")).toHaveText("Kullki Online");
  });

  test("la página ofrece ingresar, descargar la app y pedir ayuda", async ({ page }) => {
    await page.goto("/kullki-online");
    const main = page.locator("main");
    await expect(
      main.getByRole("link", { name: /Ingresar a Kullki Online/ }).first(),
    ).toHaveAttribute("href", BANKING);
    await expect(main.locator("a[href*='play.google.com']")).toBeVisible();
    await expect(main.locator("a[href*='apps.apple.com']")).toBeVisible();
    await expect(main.getByRole("link", { name: "(03) 373 1100" })).toBeVisible();
    await expect(main.getByText(/código de seguridad temporal/).first()).toBeVisible();
  });

  test("no promete medidas de seguridad sin confirmar", async ({ page }) => {
    await page.goto("/kullki-online");
    const text = (await page.locator("main").innerText()).toLowerCase();
    for (const claim of ["256 bits", "biométric", "2fa", "número de socio"]) {
      expect(text).not.toContain(claim);
    }
  });

  test("en móvil no hay desborde horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/kullki-online");
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(390);
  });
});
