import { describe, expect, it } from "vitest";
import { newsListHref, pageWindow, parseNewsSearch } from "./news";

describe("parseNewsSearch", () => {
  it("categoría conocida y página válida", () => {
    expect(parseNewsSearch({ categoria: "evento", pagina: "3" })).toEqual({
      category: "evento",
      page: 3,
    });
  });

  it("valores desconocidos o basura → sin filtro y página 1", () => {
    expect(parseNewsSearch({ categoria: "spam", pagina: "-2" })).toEqual({
      category: undefined,
      page: 1,
    });
    expect(parseNewsSearch({ pagina: "2.5" })).toEqual({ category: undefined, page: 1 });
    expect(parseNewsSearch({})).toEqual({ category: undefined, page: 1 });
  });

  it("con parámetros repetidos usa el primero", () => {
    expect(parseNewsSearch({ categoria: ["campana", "evento"] }).category).toBe("campana");
  });
});

describe("newsListHref", () => {
  it("omite los valores por defecto", () => {
    expect(newsListHref({})).toBe("/noticias");
    expect(newsListHref({ page: 1, category: null })).toBe("/noticias");
    expect(newsListHref({ category: "evento", page: 2 })).toBe(
      "/noticias?categoria=evento&pagina=2",
    );
  });

  it("ida y vuelta con parseNewsSearch", () => {
    const href = newsListHref({ category: "comunicado", page: 4 });
    const search = Object.fromEntries(new URL(href, "http://x").searchParams);
    expect(parseNewsSearch(search)).toEqual({ category: "comunicado", page: 4 });
  });
});

describe("pageWindow", () => {
  it("pocas páginas: todas", () => {
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("muchas páginas: extremos, vecinas y saltos", () => {
    expect(pageWindow(6, 12)).toEqual([1, null, 5, 6, 7, null, 12]);
    expect(pageWindow(1, 12)).toEqual([1, 2, null, 12]);
    expect(pageWindow(12, 12)).toEqual([1, null, 11, 12]);
    expect(pageWindow(3, 12)).toEqual([1, 2, 3, 4, null, 12]);
  });
});
