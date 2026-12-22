import { expect, test, type Page } from "@playwright/test";

/** Anota cada recurso que la CSP bloquea en la página (no en los marcos de terceros). */
async function collectViolations(page: Page): Promise<string[]> {
  const violations: string[] = [];
  await page.exposeFunction("reportCsp", (text: string) => violations.push(text));
  await page.addInitScript(() => {
    if (window.top !== window) return;
    document.addEventListener("securitypolicyviolation", (event) => {
      const report = (window as unknown as { reportCsp: (text: string) => void }).reportCsp;
      report(`${event.effectiveDirective}: ${event.blockedURI}`);
    });
  });
  return violations;
}

test.describe("Seguridad", () => {
  test("todas las respuestas llevan las cabeceras", async ({ request }) => {
    for (const path of ["/", "/simuladores", "/no-existe"]) {
      const headers = (await request.get(path)).headers();
      expect(headers["content-security-policy"], path).toContain("object-src 'none'");
      expect(headers["x-content-type-options"], path).toBe("nosniff");
      expect(headers["x-frame-options"], path).toBe("SAMEORIGIN");
      expect(headers["permissions-policy"], path).toContain("geolocation=(self)");
      expect(headers["x-powered-by"], path).toBeUndefined();
    }
  });

  test("la CSP bloquea un script de otro origen", async ({ page }) => {
    const violations = await collectViolations(page);
    await page.goto("/");
    await page.evaluate(() => {
      const script = document.createElement("script");
      script.src = "https://ejemplo.invalid/x.js";
      document.head.append(script);
    });
    await expect
      .poll(() => violations.join())
      .toContain("script-src-elem: https://ejemplo.invalid");
  });

  // Páginas que cargan algo de terceros, con la espera que confirma que ya lo pidieron.
  const pages: { path: string; ready: (page: Page) => Promise<void> }[] = [
    {
      path: "/",
      ready: async (page) => {
        const radio = page.getByRole("button", { name: "Escuchar en vivo" });
        await radio.click();
        await expect(page.locator("audio")).toHaveAttribute("src", /^https:/);
      },
    },
    {
      path: "/agencias",
      ready: async (page) => {
        const map = page.locator(".leaflet-container").first();
        await map.scrollIntoViewIfNeeded();
        await expect(page.locator("img.leaflet-tile").first()).toBeAttached();
      },
    },
    {
      path: "/contacto",
      ready: async (page) => {
        await expect(page.locator("script[src*='challenges.cloudflare.com']")).toBeAttached();
      },
    },
    {
      path: "/nosotros/responsabilidad-social",
      ready: async (page) => {
        await page
          .getByRole("button", { name: /^Reproducir/ })
          .first()
          .click();
        await expect(page.locator("iframe[src*='youtube-nocookie.com']")).toBeAttached();
      },
    },
    {
      path: "/quejas-reclamos",
      ready: async (page) => {
        await page.getByTitle("Formulario de quejas y reclamos").scrollIntoViewIfNeeded();
      },
    },
    { path: "/transparencia/balance-general", ready: async () => {} },
    { path: "/simuladores", ready: async () => {} },
  ];

  for (const { path, ready } of pages) {
    test(`${path} no pide nada que la CSP bloquee`, async ({ page }) => {
      // El formulario de quejas es real: nunca debe recibir visitas de las pruebas.
      await page.route("https://docs.google.com/**", (route) =>
        route.fulfill({ contentType: "text/html", body: "<h1>Formulario</h1>" }),
      );
      // Visor de PDF «disponible» para que Transparencia monte el iframe del CDN.
      await page.addInitScript(() =>
        Object.defineProperty(navigator, "pdfViewerEnabled", { get: () => true }),
      );
      const violations = await collectViolations(page);
      await page.goto(path);
      await ready(page);
      await page.waitForTimeout(1500);
      expect(violations).toEqual([]);
    });
  }
});
