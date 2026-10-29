import { describe, it, expect } from "vitest";
import { extractSecret, KNOWN_MODELS, mismatchHint, planFor, secretMatches } from "./revalidation";

describe("planFor · mapa de modelo a etiqueta de caché", () => {
  it("traduce los single types a su etiqueta", () => {
    expect(planFor("inicio")).toEqual({ tags: ["home"], unmapped: false });
    expect(planFor("gobernanza")).toEqual({ tags: ["government"], unmapped: false });
    expect(planFor("institucion")).toEqual({ tags: ["about"], unmapped: false });
  });

  it("una página de producto invalida su variante y la etiqueta general", () => {
    expect(planFor("credito").tags).toEqual(["products", "products:credito"]);
    expect(planFor("ahorro").tags).toEqual(["products", "products:ahorro"]);
    expect(planFor("inversion").tags).toEqual(["products", "products:inversion"]);
  });

  it("todo lo relativo a documentos refresca la categoría que los contiene", () => {
    // `document-period` y `legal-document` son componentes, no content types: sus
    // ediciones llegan como evento de la categoría. Se mapean igual porque apuntan a la
    // misma etiqueta y así el mapa no depende de esa distinción.
    for (const model of ["document-category", "document-period", "legal-document"]) {
      expect(planFor(model).tags).toEqual(["document-categories"]);
    }
  });

  it("marca como no mapeado un modelo desconocido, sin lanzar", () => {
    expect(planFor("content-type-que-nadie-conecto")).toEqual({ tags: [], unmapped: true });
    expect(planFor(undefined)).toEqual({ tags: [], unmapped: true });
    expect(planFor(null)).toEqual({ tags: [], unmapped: true });
    expect(planFor("")).toEqual({ tags: [], unmapped: true });
  });

  it("no devuelve el array interno, para que nadie lo mute por accidente", () => {
    const primero = planFor("credito").tags;
    primero.push("etiqueta-intrusa");
    expect(planFor("credito").tags).toEqual(["products", "products:credito"]);
  });

  it("cubre los modelos que el sitio consulta de verdad", () => {
    // Si se añade un servicio con una etiqueta nueva, este test recuerda mapear su modelo.
    expect(KNOWN_MODELS).toEqual(
      expect.arrayContaining([
        "inicio",
        "contact",
        "institucion",
        "gobernanza",
        "servicio",
        "responsabilidad-social",
        "oferta-laboral",
        "ahorro",
        "credito",
        "inversion",
        "agency",
        "job-offer",
        "document-category",
      ]),
    );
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
