import { describe, expect, it } from "vitest";
import { HEADER_LINKS, NAVIGATION_FALLBACK } from "@/config/navigation.fallback";
import { buildHeaderNav, isActivePath, isCurrentPage } from "./navigation";

describe("buildHeaderNav", () => {
  const nav = buildHeaderNav(NAVIGATION_FALLBACK);

  it("funde los grupos bajo /productos en un único mega-menú, sin Servicios", () => {
    expect(nav.products?.label).toBe("Productos");
    expect(nav.products?.groups.map((g) => g.label)).toEqual([
      "Ahorros",
      "Créditos",
      "Inversiones",
    ]);
  });

  it("deja el resto de grupos con hijos como menús propios", () => {
    expect(nav.menus.map((m) => m.label)).toEqual(["Servicios", "Nosotros"]);
  });

  it("añade los enlaces directos sin duplicar destinos de menú", () => {
    expect(nav.links.map((l) => l.href)).toEqual(HEADER_LINKS.map((l) => l.href));
    const withDuplicate = buildHeaderNav({
      ...NAVIGATION_FALLBACK,
      main: [
        ...NAVIGATION_FALLBACK.main,
        { label: "Simuladores", href: "/simuladores", children: [] },
      ],
    });
    expect(withDuplicate.links.filter((l) => l.href === "/simuladores")).toHaveLength(1);
  });

  it("sin grupos de productos no hay mega-menú de productos", () => {
    const nav = buildHeaderNav({ ...NAVIGATION_FALLBACK, main: [] });
    expect(nav.products).toBeUndefined();
    expect(nav.menus).toEqual([]);
  });

  it("toma el destacado del primer grupo de productos que lo tenga", () => {
    const featured = { title: "Credi Avanza" };
    const [first, second, ...rest] = NAVIGATION_FALLBACK.main;
    const nav = buildHeaderNav({
      ...NAVIGATION_FALLBACK,
      main: [first!, { ...second!, featured }, ...rest],
    });
    expect(nav.products?.featured).toBe(featured);
  });
});

describe("isActivePath", () => {
  it("portada solo exacta", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/nosotros", "/")).toBe(false);
  });

  it("por segmento, no por prefijo de texto", () => {
    expect(isActivePath("/productos/creditos/consumo", "/productos/creditos")).toBe(true);
    expect(isActivePath("/agencias-viejas", "/agencias")).toBe(false);
  });

  it("ignora query y externos", () => {
    expect(isActivePath("/simuladores", "/simuladores?tab=inversion")).toBe(true);
    expect(isActivePath("/", "https://kullkiwasi.com.ec/")).toBe(false);
  });
});

describe("isCurrentPage", () => {
  it("solo la página exacta", () => {
    expect(isCurrentPage("/nosotros", "/nosotros")).toBe(true);
    expect(isCurrentPage("/nosotros/gobernanza", "/nosotros")).toBe(false);
    expect(isCurrentPage("/", "/")).toBe(true);
  });
});
