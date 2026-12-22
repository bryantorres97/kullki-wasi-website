import { describe, expect, it } from "vitest";
import { readFixture } from "@/test/strapi-fixture";
import { LEGACY_TARGETS, legacyTarget } from "./legacy-routes";
import { PRODUCT_BASE, productHref, STATIC_ROUTES } from "./routes";
import type { ProductKind } from "@/types/domain/product";

describe("enlaces del sitio anterior", () => {
  it("traduce un `#/pagina` antiguo", () => {
    expect(legacyTarget("#/quienes")).toBe("/nosotros");
    expect(legacyTarget("#/Quienes/")).toBe("/nosotros");
    expect(legacyTarget("#/contacto?x=1")).toBe("/contacto");
  });

  it("ignora anclas normales y páginas sin equivalente", () => {
    for (const hash of ["", "#", "#formulario", "#/", "#/rifa", "#/constructor", "#//otro.com"]) {
      expect(legacyTarget(hash)).toBeNull();
    }
  });

  it("todos los destinos existen", () => {
    const products = readFixture("products").data as { kind: ProductKind; slug: string }[];
    const known = new Set([
      ...STATIC_ROUTES.map((route) => route.path),
      ...Object.values(PRODUCT_BASE),
      ...products.map((product) => productHref(product.kind, product.slug)),
    ]);
    expect(LEGACY_TARGETS.filter((path) => !known.has(path))).toEqual([]);
  });
});
