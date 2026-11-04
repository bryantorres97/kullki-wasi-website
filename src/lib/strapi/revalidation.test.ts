import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { extractSecret, KNOWN_MODELS, mismatchHint, planFor, secretMatches } from "./revalidation";

const CMS_API = join(process.cwd(), "..", "kullki-wasi-cms", "src", "api");
const SERVICES = join(process.cwd(), "src", "services");

describe("planFor · del webhook a las etiquetas de caché", () => {
  it("un single type invalida su etiqueta", () => {
    expect(planFor({ event: "entry.publish", model: "home-page" })).toEqual({
      tags: ["home-page"],
      unmapped: false,
    });
    expect(planFor({ event: "entry.update", model: "simulator-settings" }).tags).toEqual([
      "simulator-settings",
    ]);
  });

  it("una entrada de colección invalida la colección y su slug", () => {
    expect(planFor({ model: "service", entry: { slug: "seguro-vida" } }).tags).toEqual([
      "services",
      "service:seguro-vida",
    ]);
    expect(planFor({ model: "product", entry: { slug: "consumo" } }).tags).toEqual([
      "products",
      "product:consumo",
    ]);
    // Sin slug (o con uno que no es texto), solo la colección.
    expect(planFor({ model: "product", entry: { slug: 42 } }).tags).toEqual(["products"]);
  });

  it("editar una agencia refresca también las ofertas, que muestran su nombre", () => {
    expect(planFor({ model: "agency" }).tags).toEqual(["agencies", "jobs"]);
  });

  it("un media editado invalida todo el contenido: puede estar en cualquier página", () => {
    const { tags, unmapped } = planFor({ event: "media.update" });
    expect(unmapped).toBe(false);
    expect(tags).toEqual(
      expect.arrayContaining(["home-page", "products", "services", "site-settings"]),
    );
  });

  it("los formularios entrantes y las noticias se reconocen y no invalidan nada", () => {
    for (const model of ["contact-message", "complaint", "job-application", "news-article"]) {
      expect(planFor({ event: "entry.update", model })).toEqual({ tags: [], unmapped: false });
    }
  });

  it("marca como no mapeado un modelo desconocido, sin lanzar", () => {
    expect(planFor({ model: "content-type-que-nadie-conecto" })).toEqual({
      tags: [],
      unmapped: true,
    });
    expect(planFor({})).toEqual({ tags: [], unmapped: true });
    expect(planFor(null)).toEqual({ tags: [], unmapped: true });
  });

  it("no devuelve el array interno, para que nadie lo mute por accidente", () => {
    planFor({ model: "home-page" }).tags.push("etiqueta-intrusa");
    expect(planFor({ model: "home-page" }).tags).toEqual(["home-page"]);
  });

  it.skipIf(!existsSync(CMS_API))("cada content type del CMS está mapeado o ignorado", () => {
    const models = readdirSync(CMS_API).flatMap((api) => {
      const dir = join(CMS_API, api, "content-types");
      return readdirSync(dir).map(
        (ct) =>
          JSON.parse(readFileSync(join(dir, ct, "schema.json"), "utf8")).info
            .singularName as string,
      );
    });
    expect(models.filter((m) => !KNOWN_MODELS.includes(m))).toEqual([]);
  });

  it("cada etiqueta literal de los services la invalida algún modelo", () => {
    const all = new Set(planFor({ event: "media.update" }).tags);
    const literal = readdirSync(SERVICES)
      .filter((f) => f.endsWith(".service.ts"))
      .flatMap((f) => [...readFileSync(join(SERVICES, f), "utf8").matchAll(/cacheTag\(([^)]*)\)/g)])
      .flatMap((m) => [...m[1]!.matchAll(/"([^"]+)"/g)].map((t) => t[1]!));
    expect(literal.length).toBeGreaterThan(10);
    expect(literal.filter((t) => !all.has(t))).toEqual([]);
  });
});

describe("secretMatches", () => {
  it("acepta el secreto correcto", () => {
    expect(secretMatches("s3creto-largo", "s3creto-largo")).toBe(true);
  });

  it("rechaza uno distinto", () => {
    expect(secretMatches("s3creto-largo", "otro-secreto")).toBe(false);
  });

  it("rechaza sin lanzar cuando las longitudes difieren", () => {
    // Comparar las cadenas crudas con timingSafeEqual lanzaría aquí, y la excepción
    // revelaría la longitud del secreto esperado. Se hashean antes justamente por esto.
    expect(() => secretMatches("corto", "un-secreto-mucho-mas-largo")).not.toThrow();
    expect(secretMatches("corto", "un-secreto-mucho-mas-largo")).toBe(false);
  });

  it("rechaza cuando falta cualquiera de los dos lados", () => {
    expect(secretMatches(null, "esperado")).toBe(false);
    expect(secretMatches(undefined, "esperado")).toBe(false);
    expect(secretMatches("", "esperado")).toBe(false);
    expect(secretMatches("recibido", undefined)).toBe(false);
    expect(secretMatches("recibido", "")).toBe(false);
  });
});

describe("extractSecret", () => {
  it("lee la cabecera propia", () => {
    const headers = new Headers({ "x-revalidate-secret": "abc123" });
    expect(extractSecret(headers)).toBe("abc123");
  });

  it("acepta Authorization: Bearer", () => {
    expect(extractSecret(new Headers({ authorization: "Bearer abc123" }))).toBe("abc123");
    expect(extractSecret(new Headers({ authorization: "bearer abc123" }))).toBe("abc123");
  });

  it("da preferencia a la cabecera propia sobre Authorization", () => {
    const headers = new Headers({
      "x-revalidate-secret": "propia",
      authorization: "Bearer otra",
    });
    expect(extractSecret(headers)).toBe("propia");
  });

  it("devuelve null cuando no hay secreto", () => {
    expect(extractSecret(new Headers())).toBeNull();
    expect(extractSecret(new Headers({ authorization: "Basic dXNlcjpwYXNz" }))).toBeNull();
  });
});

describe("secretMatches · espacios circundantes", () => {
  it("acepta el secreto aunque llegue con un salto de linea pegado", () => {
    // El caso real: copiar el secreto desde una terminal arrastra un \n, y tanto el
    // panel de Vercel como el campo de cabeceras de Strapi lo conservan. Dos valores
    // visualmente identicos que no coincidian byte a byte.
    expect(secretMatches("s3creto\n", "s3creto")).toBe(true);
    expect(secretMatches("s3creto", "s3creto\n")).toBe(true);
    expect(secretMatches("  s3creto  ", "s3creto")).toBe(true);
    expect(secretMatches("s3creto\r\n", "s3creto")).toBe(true);
  });

  it("sigue rechazando un secreto que de verdad es otro", () => {
    expect(secretMatches("  otro  ", "s3creto")).toBe(false);
  });

  it("no confunde un secreto en blanco con uno valido", () => {
    expect(secretMatches("   ", "s3creto")).toBe(false);
    expect(secretMatches("s3creto", "   ")).toBe(false);
  });
});

describe("mismatchHint", () => {
  it("distingue el caso de cabecera ausente", () => {
    expect(mismatchHint(null, "esperado")).toContain("ninguna cabecera");
  });

  it("distingue mismo largo de largo distinto", () => {
    expect(mismatchHint("abcdef", "uvwxyz")).toContain("misma longitud");
    expect(mismatchHint("abc", "uvwxyz")).toContain("longitudes distintas");
  });

  it("no revela el secreto ni su longitud", () => {
    const pista = mismatchHint("abcdef", "secreto-real-larguisimo");
    expect(pista).not.toContain("secreto-real-larguisimo");
    expect(pista).not.toMatch(/\d/);
  });
});
