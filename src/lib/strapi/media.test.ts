import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetEnvCache } from "@/config/env";
import { stubStrapiEnv } from "@/test/strapi-fixture";
import { mediaUrl, toAbsoluteMediaUrl, toImage, toImages } from "./media";
import { buildQuery, endpoint } from "./query";

beforeEach(() => {
  resetEnvCache();
  stubStrapiEnv();
});
afterEach(() => vi.unstubAllEnvs());

describe("media", () => {
  it("antepone el host del CMS solo a rutas relativas", () => {
    expect(toAbsoluteMediaUrl("/uploads/a.jpg")).toBe("http://localhost:1337/uploads/a.jpg");
    expect(toAbsoluteMediaUrl("https://cdn.test/a.jpg")).toBe("https://cdn.test/a.jpg");
    // Una URL dentro de un parámetro no convierte en absoluta a la ruta.
    expect(toAbsoluteMediaUrl("/uploads/r?to=http://x")).toBe(
      "http://localhost:1337/uploads/r?to=http://x",
    );
  });

  it("media vacía → undefined", () => {
    expect(mediaUrl(null)).toBeUndefined();
    expect(mediaUrl({ url: "  " })).toBeUndefined();
    expect(toImage(undefined)).toBeUndefined();
  });

  it("alt del panel; si falta, el de reserva; dimensiones solo si son válidas", () => {
    expect(
      toImage({ url: "/a.jpg", alternativeText: " ", width: 0, height: 600 }, "Ahorro"),
    ).toEqual({
      src: "http://localhost:1337/a.jpg",
      alt: "Ahorro",
      width: undefined,
      height: 600,
      mime: undefined,
    });
    expect(toImage({ url: "/a.jpg", alternativeText: "Socia en la agencia" }, "x")?.alt).toBe(
      "Socia en la agencia",
    );
  });

  it("listas de media descartan las vacías", () => {
    expect(toImages([{ url: "/a.jpg" }, { url: "" }]).length).toBe(1);
    expect(toImages(null)).toEqual([]);
  });
});

describe("query", () => {
  it("codifica solo los valores, como espera Strapi", () => {
    expect(buildQuery({ filters: { slug: { $eq: "a b" } } })).toBe("filters[slug][$eq]=a%20b");
  });

  it("no añade `?` sin parámetros", () => {
    expect(endpoint("/api/x")).toBe("/api/x");
    expect(endpoint("/api/x", {})).toBe("/api/x");
  });
});
