import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RATES_FIXTURE } from "@/lib/finance/__fixtures__/rates.fixture";
import type { Product } from "@/types/domain/product";
import {
  capitalBandLabel,
  creditSummary,
  keyFacts,
  matchesAudience,
  matrixCell,
  parseAudience,
  primaryAction,
  productFigure,
  relatedProducts,
  splitBulletList,
} from "./products";

const product = (over: Partial<Product>): Product => ({
  id: "1",
  slug: "p",
  name: "Producto",
  kind: "savings",
  href: "/productos/ahorros/p",
  facts: [],
  benefits: [],
  requirements: [],
  conditions: [],
  simulable: false,
  audience: "personas",
  featured: false,
  faq: [],
  seo: {},
  ...over,
});

const credit = (slug: string, annualRate: number, maxAmount: number, maxTermMonths: number) =>
  product({
    slug,
    kind: "credit",
    simulable: true,
    creditTerms: { annualRate, minAmount: 300, maxAmount, maxTermMonths, minTermMonths: 1 },
  });

describe("filtro por audiencia", () => {
  it("valores desconocidos equivalen a «todos»", () => {
    expect(parseAudience("ninos")).toBe("ninos");
    expect(parseAudience("<script>")).toBe("todos");
    expect(parseAudience(null)).toBe("todos");
  });

  it("«negocios» filtra productos de empresas y los de «todos» aparecen siempre", () => {
    expect(matchesAudience("empresas", "negocios")).toBe(true);
    expect(matchesAudience("personas", "negocios")).toBe(false);
    expect(matchesAudience("todos", "ninos")).toBe(true);
    expect(matchesAudience("ninos", "todos")).toBe(true);
  });
});

describe("cifras", () => {
  it("creditSummary: tasa mínima, monto y plazo máximos", () => {
    expect(
      creditSummary([credit("a", 15.5, 50_000, 60), credit("b", 13.99, 30_000, 42), product({})]),
    ).toEqual({ minRate: 13.99, maxAmount: 50_000, maxTermMonths: 60 });
    expect(creditSummary([product({})])).toBeUndefined();
  });

  it("productFigure usa la cifra del editor y, en créditos, la tasa", () => {
    expect(productFigure(product({ figure: "13,99 %" }))).toMatchObject({
      value: "13,99",
      suffix: "%",
    });
    expect(productFigure(credit("a", 15.5, 1, 1))).toEqual({
      value: "15,50",
      suffix: "%",
      label: "Tasa nominal anual",
    });
    expect(productFigure(product({}))).toBeUndefined();
  });

  it("keyFacts muestra un costo de mantenimiento 0 y omite lo que el CMS no publica", () => {
    const facts = keyFacts(product({ savingsTerms: { maintenanceFee: 0 } }));
    expect(facts).toEqual([{ label: "Costo de mantenimiento", value: "USD 0,00" }]);
  });

  it("keyFacts pone primero las cifras propias del producto", () => {
    const facts = keyFacts(
      product({
        facts: [{ label: "Apertura, personas naturales", value: "USD 30,00" }],
        savingsTerms: { minBalance: 10 },
      }),
    );
    expect(facts[0]).toEqual({ label: "Apertura, personas naturales", value: "USD 30,00" });
    expect(facts).toHaveLength(2);
  });

  it("keyFacts de un crédito: tasa, monto y plazo", () => {
    expect(keyFacts(credit("a", 15.5, 50_000, 60)).map((f) => f.label)).toEqual([
      "Tasa nominal anual",
      "Monto",
      "Plazo",
    ]);
  });
});

describe("acciones y relacionados", () => {
  it("la acción depende del tipo de producto", () => {
    expect(primaryAction(credit("consumo", 1, 1, 1)).href).toBe("/simuladores?producto=consumo");
    expect(primaryAction(product({ slug: "vista" })).href).toBe("/contacto?producto=vista");
    expect(primaryAction(product({ kind: "investment" })).href).toBe("/simuladores?tab=inversion");
  });

  it("relacionados: misma familia, sin el propio, destacados primero", () => {
    const all = [
      product({ slug: "a" }),
      product({ slug: "b", featured: true }),
      product({ slug: "c" }),
      credit("d", 1, 1, 1),
    ];
    expect(relatedProducts(all, all[0]!).map((p) => p.slug)).toEqual(["b", "c"]);
  });
});

describe("matriz de inversión", () => {
  const bands = RATES_FIXTURE.investment;

  it("etiqueta las bandas de capital sin huecos", () => {
    expect(capitalBandLabel(bands, 0)).toBe("USD 300 – 3.000");
    expect(capitalBandLabel(bands, bands.capitalFrom.length - 1)).toMatch(/en adelante$/);
  });

  it("cada celda describe su banda y enlaza al simulador en su cota inferior", () => {
    const cell = matrixCell(bands, 0, 0)!;
    expect(cell.rate).toBe(bands.rateMatrix[0]![0]);
    expect(cell.description).toMatch(/^USD 300 – 3\.000 · 31 – 60 días · \d+,\d{2} %$/);
    expect(cell.href).toBe("/simuladores?tab=inversion&monto=300&dias=31");
    expect(matrixCell(bands, 99, 0)).toBeUndefined();
  });
});

describe("splitBulletList", () => {
  it("separa entradilla, viñetas y párrafo final", () => {
    expect(splitBulletList("Envía dinero.\n\n- Rápido\n- Seguro\n\n**Aliados:** X")).toEqual({
      lead: "Envía dinero.",
      items: ["Rápido", "Seguro"],
      rest: "**Aliados:** X",
    });
  });
  it("sin viñetas devuelve undefined", () => {
    expect(splitBulletList("Solo texto")).toBeUndefined();
    expect(splitBulletList(undefined)).toBeUndefined();
  });
});

/**
 * Criterio de salida de la fase 6: ningún porcentaje ni monto escrito a mano en las páginas
 * de productos ni en sus componentes. Todas las cifras salen de Strapi.
 */
describe("sin cifras literales en productos", () => {
  const roots = [
    "src/app/productos",
    "src/components/sections/products",
    // Fase 7: el simulador tampoco escribe tasas ni montos.
    "src/app/simuladores",
    "src/components/simulators",
  ];
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) return walk(path);
      return /\.tsx$/.test(name) && !/\.test\./.test(name) ? [path] : [];
    });
  const files = roots.flatMap(walk);
  // «13,99 %», «5%», «USD 300», «$1.000». No casa con `{formatRate(x)} %` (sin dígito delante).
  const FIGURE = /\d[\d.,]*\s?%|USD\s?\d|\$\s?\d/;

  it("encuentra los archivos", () => {
    expect(files.length).toBeGreaterThan(5);
  });

  it.each(files)("%s", (file) => {
    const offending = readFileSync(file, "utf8")
      .split("\n")
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      // Clases de Tailwind con porcentajes o px (`w-[85%]`) no son cifras para el socio.
      .map((line) => line.replace(/className=("[^"]*"|\{[^}]*\})/g, ""))
      // Márgenes de IntersectionObserver (`rootMargin: "0px 0px -40% 0px"`), tampoco.
      .map((line) => line.replace(/rootMargin:\s*"[^"]*"/g, ""))
      .filter((line) => FIGURE.test(line));
    expect(offending).toEqual([]);
  });
});
