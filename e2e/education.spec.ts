import { expect, test } from "@playwright/test";

test.describe("educación financiera", () => {
  test("lleva al registro y al Aula Virtual en otra pestaña", async ({ page }) => {
    await page.goto("/educacion-financiera");
    await expect(page.locator("h1:visible")).toHaveText("Educación Financiera");
    const section = page.locator("section[aria-labelledby='cursos']");
    await expect(section.getByRole("link", { name: /Ir al formulario/ })).toHaveAttribute(
      "href",
      /campusvirtual\.kullkiwasi\.com\.ec\/login\/signup\.php$/,
    );
    await expect(section.getByRole("link", { name: /Ir al Aula Virtual/ })).toHaveAttribute(
      "target",
      "_blank",
    );
    await expect(section.getByRole("link", { name: /Ir a Edúcate/ })).toHaveAttribute(
      "href",
      "https://educate.cosede.gob.ec/",
    );
  });

  test("el presupuesto reacciona al ingreso y avisa si no es válido", async ({ page }) => {
    await page.goto("/educacion-financiera");
    const form = page.getByRole("form", { name: "Planifica tu presupuesto" });
    const income = form.getByRole("spinbutton", { name: /Tu ingreso mensual/ });
    await income.fill("1000");
    await expect(form.getByText(/USD 500,00/).first()).toBeVisible();
    await expect(form.getByText(/USD 3\.000,00/)).toBeVisible();
    await income.fill("0");
    await expect(form.getByText("Escribe un ingreso mayor a cero")).toBeVisible();
  });

  test("las guías de seguridad cambian de tema", async ({ page }) => {
    await page.goto("/educacion-financiera");
    await expect(page.getByText(/Todo trámite de crédito es gratuito/)).toBeVisible();
    await page.getByRole("tab", { name: "Cajeros" }).click();
    await expect(page.getByText(/Cubre el teclado/)).toBeVisible();
    await expect(page.getByText(/Todo trámite de crédito es gratuito/)).toBeHidden();
  });

  test("en móvil no hay desborde horizontal", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/educacion-financiera");
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width).toBeLessThanOrEqual(390);
  });
});
