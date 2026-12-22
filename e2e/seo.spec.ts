import { expect, test } from "@playwright/test";

type Node = Record<string, unknown>;

/** Campos sin los que Google descarta cada tipo (los recomendados no se exigen). */
const REQUIRED: Record<string, string[]> = {
  FinancialService: ["name", "address"],
  BreadcrumbList: ["itemListElement"],
  FAQPage: ["mainEntity"],
  ItemList: ["itemListElement"],
  JobPosting: ["title", "description", "hiringOrganization", "jobLocation"],
};

const first = (html: string, pattern: RegExp) => pattern.exec(html)?.[1];

test("cada página del sitemap tiene título, descripción, canonical y datos válidos", async ({
  request,
  isMobile,
}) => {
  test.skip(isMobile, "el HTML es el mismo en móvil y escritorio");
  test.setTimeout(120_000);

  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url!).pathname);
  const problems: string[] = [];
  const titles = new Map<string, string>();

  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const title = first(html, /<title>([^<]+)<\/title>/);
    if (!title) problems.push(`${path}: sin título`);
    else if (titles.has(title)) problems.push(`${path}: título repetido con ${titles.get(title)}`);
    else titles.set(title, path);

    if (!first(html, /<meta name="description" content="([^"]+)"/)) {
      problems.push(`${path}: sin descripción`);
    }
    if (!first(html, /<meta property="og:image" content="([^"]+)"/)) {
      problems.push(`${path}: sin imagen social`);
    }
    const canonical = first(html, /<link rel="canonical" href="([^"]+)"/);
    if (!canonical || new URL(canonical).pathname !== path) {
      problems.push(`${path}: canonical ${canonical ?? "ausente"}`);
    }

    for (const [, json] of html.matchAll(
      /<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    )) {
      const node = JSON.parse(json!) as Node;
      for (const field of REQUIRED[String(node["@type"])] ?? []) {
        const value = node[field];
        if (!value || (Array.isArray(value) && value.length === 0)) {
          problems.push(`${path}: ${String(node["@type"])} sin ${field}`);
        }
      }
    }
  }
  expect(problems).toEqual([]);
});

test("un enlace del sitio anterior llega a su página actual", async ({ page }) => {
  await page.goto("/#/quienes");
  await expect(page).toHaveURL(/\/nosotros$/);
  await page.goto("/#/crecon");
  await expect(page).toHaveURL(/\/productos\/creditos\/consumo$/);
});
