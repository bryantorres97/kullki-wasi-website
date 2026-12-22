import { expect, test } from "@playwright/test";

test("la portada responde y declara el idioma es-EC", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBe(true);
  await expect(page.locator("html")).toHaveAttribute("lang", "es-EC");
});

test("la cabecera no tiembla al detener el scroll cerca de su umbral", async ({ page }) => {
  await page.goto("/quejas-reclamos");
  await page.evaluate(() => window.scrollTo(0, 36));
  await expect(page.locator("header[data-scrolled]")).toBeVisible();
  const changes = await page.evaluate(async () => {
    let count = 0;
    const observer = new MutationObserver((records) => (count += records.length));
    observer.observe(document.querySelector("header[data-scrolled]")!, {
      attributeFilter: ["data-scrolled"],
    });
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return count;
  });
  expect(changes).toBe(0);
});
