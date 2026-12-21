import { expect, test, type Page } from "@playwright/test";
import { present } from "./present";

/** Índice de la diapositiva visible (la única sin `aria-hidden`). */
const currentSlide = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll("[aria-roledescription=diapositiva]")].findIndex(
      (el) => el.getAttribute("aria-hidden") !== "true",
    ),
  );

test.describe("portada", () => {
  test("tiene un único H1 y las secciones principales", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    for (const name of [
      "Soluciones para cada etapa de tu vida",
      "Tu dinero, protegido y supervisado",
    ]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    }
    await expect(page.getByRole("navigation", { name: "Accesos rápidos" })).toBeVisible();
  });

  test.describe("carrusel", () => {
    test.skip(({ isMobile }) => isMobile, "el hover solo aplica con puntero");

    test("avanza solo y se pausa con el puntero encima", async ({ page }) => {
      await page.goto("/");
      const carousel = page.getByRole("region", { name: "Campañas destacadas" });
      const slides = await carousel.locator("[aria-roledescription=diapositiva]").count();
      test.skip(slides < 2, "el CMS tiene una sola campaña");

      // Puntero fuera del carrusel: debe avanzar tras el intervalo (7 s en la semilla).
      await page.mouse.move(0, page.viewportSize()!.height - 1);
      await expect.poll(() => currentSlide(page), { timeout: 12_000 }).toBe(1);

      // Con el puntero encima no cambia aunque pase más de un intervalo.
      await carousel.hover();
      await page.waitForTimeout(9_000);
      expect(await currentSlide(page)).toBe(1);
    });

    test("las flechas del teclado cambian de diapositiva", async ({ page }) => {
      await page.goto("/");
      const next = page.getByRole("button", { name: "Diapositiva siguiente" });
      test.skip((await present(next)) === 0, "el CMS tiene una sola campaña");
      await next.focus();
      await page.keyboard.press("ArrowRight");
      expect(await currentSlide(page)).toBe(1);
      await page.keyboard.press("ArrowLeft");
      expect(await currentSlide(page)).toBe(0);
    });
  });

  test("el mini-simulador enlaza al simulador con los valores elegidos", async ({ page }) => {
    await page.goto("/");
    const link = page.getByRole("link", { name: "Ver tabla completa" });
    test.skip((await present(link)) === 0, "tasas no disponibles en el CMS");
    await expect(link).toHaveAttribute("href", /\/simuladores\?producto=.+&monto=\d+&plazo=\d+/);
  });
});
