import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HEADER_LINKS, NAVIGATION_FALLBACK, REQUIRED_LEGAL_LINKS } from "./navigation.fallback";
import { STATIC_ROUTES } from "./routes";

const APP = join(process.cwd(), "src/app");

/** ¿Hay un `page.tsx` para la ruta? Un segmento sin carpeta propia puede ser `[dinámico]`. */
function hasPage(path: string, allowDynamic: boolean): boolean {
  let dir = APP;
  for (const segment of path.split("/").filter(Boolean)) {
    const exact = join(dir, segment);
    if (existsSync(exact)) {
      dir = exact;
      continue;
    }
    const dynamic = allowDynamic && readdirSync(dir).find((name) => /^\[.+\]$/.test(name));
    if (!dynamic) return false;
    dir = join(dir, dynamic);
  }
  return existsSync(join(dir, "page.tsx"));
}

describe("ninguna ruta anunciada carece de página", () => {
  it.each(STATIC_ROUTES.map((route) => route.path))("sitemap: %s", (path) => {
    expect(hasPage(path, false)).toBe(true);
  });

  const nav = [
    ...NAVIGATION_FALLBACK.main.flatMap((item) => [item.href, ...item.children.map((c) => c.href)]),
    ...NAVIGATION_FALLBACK.footerColumns.flatMap((column) => column.links.map((l) => l.href)),
    ...[...NAVIGATION_FALLBACK.legalLinks, ...HEADER_LINKS, ...REQUIRED_LEGAL_LINKS].map(
      (l) => l.href,
    ),
  ]
    .filter((href): href is string => !!href && href !== "/sitemap.xml")
    .map((href) => href.split(/[?#]/)[0]!);

  it.each([...new Set(nav)])("menú de reserva: %s", (path) => {
    expect(hasPage(path, true)).toBe(true);
  });

  it("detecta una ruta inexistente", () => {
    expect(hasPage("/no-existe", true)).toBe(false);
  });
});
