import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Auditoría automática WCAG 2.2 AA de todo el sitemap. Solo detecta lo que una máquina puede ver:
 * no sustituye la revisión con teclado y lector de pantalla.
 *
 * El movimiento se reduce para medir el contraste del estado final y no de un fundido a medias.
 * Los marcos de terceros (YouTube, Google Forms, Turnstile) quedan fuera: no son nuestros.
 */
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
const BATCHES = 4;

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (let batch = 0; batch < BATCHES; batch++) {
  test(`el sitemap no tiene fallos de accesibilidad (${batch + 1}/${BATCHES})`, async ({
    page,
    request,
  }) => {
    test.setTimeout(180_000);
    await page.route(/docs\.google\.com|challenges\.cloudflare\.com/, (route) => route.abort());

    const xml = await (await request.get("/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, url]) => new URL(url!).pathname,
    );
    expect(paths.length).toBeGreaterThan(30);

    const failures: string[] = [];
    for (const path of paths.filter((_, index) => index % BATCHES === batch)) {
      await page.goto(path);
      await expect(page.locator("h1:visible")).toHaveCount(1);
      const { violations } = await new AxeBuilder({ page })
        .withTags(TAGS)
        .exclude("iframe")
        .analyze();
      for (const { id, impact, nodes } of violations) {
        failures.push(
          `${path} · ${impact} · ${id} · ${nodes.length} × ${nodes[0]!.target.join(" ")}`,
        );
      }
    }
    expect(failures).toEqual([]);
  });
}
