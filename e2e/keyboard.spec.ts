import { expect, test } from "@playwright/test";

test.describe("Teclado", () => {
  test("lo primero que recibe el foco es «Saltar al contenido», y funciona", async ({ page }) => {
    await page.goto("/simuladores");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#contenido")).toBeFocused();
  });

  test("el mega-menú se abre y se cierra con el teclado", async ({ page, isMobile }) => {
    test.skip(isMobile, "el mega-menú es el de escritorio");
    await page.goto("/simuladores");
    const trigger = page.locator("header").getByRole("button", { name: "Productos" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });

  test("el menú móvil retiene el foco y lo devuelve al cerrar", async ({ page, isMobile }) => {
    test.skip(!isMobile, "el cajón es el de móvil");
    await page.goto("/simuladores");
    const trigger = page.getByRole("button", { name: "Abrir menú" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", { name: "Menú" });
    await expect(dialog).toBeVisible();
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
