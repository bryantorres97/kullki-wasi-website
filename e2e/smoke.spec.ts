import { expect, test } from "@playwright/test";

test("la portada responde y declara el idioma es-EC", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-EC");
});
