import { describe, expect, it } from "vitest";
import { announcementKey } from "@/components/layout/announcement-bar";
import { filterItems } from "@/components/layout/product-quick-search";
import { NAVIGATION_FALLBACK } from "@/config/navigation.fallback";
import { STATIC_ROUTES } from "@/config/routes";
import { buildSitemap } from "@/lib/seo/sitemap";
import { resolveWhatsapp, whatsappHref } from "@/lib/whatsapp";
import { lowestCreditRate, withFallbackLists } from "@/services/layout.service";

describe("layout.service", () => {
  it("lowestCreditRate ignora tasas ausentes o no positivas", () => {
    expect(lowestCreditRate([16, undefined, 15.5, 0, 22])).toBe(15.5);
    expect(lowestCreditRate([undefined])).toBeUndefined();
  });

  it("withFallbackLists repone por partes las listas vacías", () => {
    const nav = withFallbackLists({
      main: [],
      footerColumns: [{ title: "X", links: [] }],
      legalLinks: [],
    });
    expect(nav.main).toBe(NAVIGATION_FALLBACK.main);
    expect(nav.footerColumns).toEqual([{ title: "X", links: [] }]);
    expect(nav.legalLinks).toBe(NAVIGATION_FALLBACK.legalLinks);
  });
});

describe("whatsapp", () => {
  it("construye wa.me con solo dígitos y el mensaje codificado", () => {
    expect(whatsappHref("+593 99 123 4567", "Hola, ¿qué tal?")).toBe(
      "https://wa.me/593991234567?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F",
    );
  });

  it("sin número válido no hay botón", () => {
    expect(resolveWhatsapp(undefined)).toBeUndefined();
    expect(resolveWhatsapp("123")).toBeUndefined();
    expect(resolveWhatsapp("593991234567")?.number).toBe("593991234567");
  });
});

describe("announcementKey", () => {
  it("es estable y cambia con el texto", () => {
    expect(announcementKey("Hola")).toBe(announcementKey("Hola"));
    expect(announcementKey("Hola")).not.toBe(announcementKey("Hola."));
    expect(announcementKey("Hola")).toMatch(/^kw-announcement-[0-9a-z]+$/);
  });
});

describe("filterItems", () => {
  const items = [
    { name: "Crédito de Consumo", href: "/a", kind: "Crédito" },
    { name: "Depósito a plazo fijo", href: "/b", kind: "Inversión" },
  ];
  it("ignora tildes y mayúsculas", () => {
    expect(filterItems(items, "CREDITO").map((i) => i.href)).toEqual(["/a"]);
    expect(filterItems(items, "inversion").map((i) => i.href)).toEqual(["/b"]);
  });
  it("sin consulta devuelve los primeros", () => {
    expect(filterItems(items, "  ", 1)).toHaveLength(1);
  });
});

describe("buildSitemap", () => {
  const empty = {
    savings: [],
    credits: [],
    investments: [],
    services: [],
    categories: [],
  };

  it("incluye todas las rutas fijas con URL absoluta", () => {
    const map = buildSitemap(empty);
    expect(map).toHaveLength(STATIC_ROUTES.length);
    expect(map.every((e) => /^https?:\/\//.test(e.url))).toBe(true);
  });

  it("añade fichas, servicios y categorías sin duplicar", () => {
    const map = buildSitemap({
      ...empty,
      credits: ["consumo"],
      services: ["kullki-giro"],
      categories: ["balances", "tasas-y-tarifas"],
    });
    const urls = map.map((e) => e.url);
    expect(urls.some((u) => u.endsWith("/productos/creditos/consumo"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/productos/servicios/kullki-giro"))).toBe(true);
    expect(urls.filter((u) => u.endsWith("/transparencia/tasas-y-tarifas"))).toHaveLength(1);
  });
});
