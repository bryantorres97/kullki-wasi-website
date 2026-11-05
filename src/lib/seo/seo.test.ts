import { describe, it, expect } from "vitest";
import { absoluteUrl, ORGANIZATION, pageMetadata, withoutBrandSuffix } from "./metadata";
import {
  branchesSchema,
  breadcrumbSchema,
  jobPostingSchema,
  organizationSchema,
} from "./structured-data";
import type { JobOffer } from "@/types/domain/institutional";
import type { Agency } from "@/types/domain/agency";

describe("pageMetadata", () => {
  it("fija un canonical propio por página", () => {
    const meta = pageMetadata({
      title: "Créditos",
      description: "Financiamos tus sueños.",
      path: "/productos/creditos",
    });

    // La regresión que esto evita: el canonical estaba en el layout raíz, Next lo
    // heredaba a las 20 rutas, y todas declaraban canonical hacia la portada.
    expect(meta.alternates?.canonical).toBe("/productos/creditos");
  });

  it("normaliza la ruta para que el canonical sea estable", () => {
    expect(
      pageMetadata({ title: "T", description: "D", path: "contacto" }).alternates?.canonical,
    ).toBe("/contacto");
    expect(
      pageMetadata({ title: "T", description: "D", path: "/contacto/" }).alternates?.canonical,
    ).toBe("/contacto");
    expect(pageMetadata({ title: "T", description: "D", path: "/" }).alternates?.canonical).toBe(
      "/",
    );
  });

  it("deja el título sin marca, para que la plantilla del layout la añada una sola vez", () => {
    const meta = pageMetadata({ title: "Contacto", description: "D", path: "/contacto" });
    expect(meta.title).toBe("Contacto");
    expect(meta.title).not.toContain("Kullki Wasi");
  });

  it("sí añade la marca al título social: las redes no aplican la plantilla de Next", () => {
    const meta = pageMetadata({ title: "Contacto", description: "D", path: "/contacto" });
    expect(meta.openGraph?.title).toBe("Contacto | COAC Kullki Wasi");
    expect(meta.twitter?.title).toBe("Contacto | COAC Kullki Wasi");
  });

  it("respeta un título absoluto sin duplicar la marca", () => {
    const meta = pageMetadata({
      title: { absolute: "COAC Kullki Wasi | Cooperativa de Ahorro y Crédito en Ecuador" },
      description: "D",
      path: "/",
    });
    expect(meta.openGraph?.title).toBe(
      "COAC Kullki Wasi | Cooperativa de Ahorro y Crédito en Ecuador",
    );
    // Una sola vez, no dos.
    expect((meta.openGraph?.title as string).match(/COAC Kullki Wasi/g)).toHaveLength(1);
  });

  it("no toca robots salvo que se pida noindex, para no anular el interruptor del sitio", () => {
    // El layout decide la indexación global con SITE_INDEXABLE. Si cada página fijara
    // `robots`, ese interruptor dejaría de tener efecto sin que nadie lo notara.
    expect(pageMetadata({ title: "T", description: "D", path: "/x" }).robots).toBeUndefined();
    expect(
      pageMetadata({ title: "T", description: "D", path: "/x", noindex: true }).robots,
    ).toEqual({ index: false, follow: true });
  });

  it("incluye una imagen social con dimensiones", () => {
    const meta = pageMetadata({ title: "T", description: "D", path: "/x" });
    expect(meta.openGraph?.images).toEqual([
      { url: "/opengraph-image", width: 1200, height: 630, alt: "T | COAC Kullki Wasi" },
    ]);
  });
});

describe("absoluteUrl", () => {
  it("produce una URL absoluta y normalizada", () => {
    expect(absoluteUrl("/contacto")).toMatch(/^https?:\/\/.+\/contacto$/);
    expect(absoluteUrl("/contacto/")).toMatch(/\/contacto$/);
  });
});

describe("organizationSchema", () => {
  it("declara una FinancialService con los datos de contacto reales", () => {
    const schema = organizationSchema();
    expect(schema["@type"]).toBe("FinancialService");
    expect(schema.name).toBe(ORGANIZATION.name);
    expect(schema.telephone).toBe(ORGANIZATION.telephone);
    expect(schema.address.addressLocality).toBe("Ambato");
    expect(schema.sameAs.length).toBeGreaterThan(0);
  });

  it("usa un @id estable, para que las sucursales puedan referenciarlo", () => {
    expect(organizationSchema()["@id"]).toBe(`${absoluteUrl("/")}#organization`);
  });
});

describe("branchesSchema", () => {
  const agencia = (extra: Partial<Agency> = {}): Agency => ({
    id: "a1",
    slug: "matriz-ambato",
    name: "Matriz Ambato",
    type: "matriz",
    region: "Tungurahua",
    address: "Av. 12 de Noviembre y Montalvo",
    services: [],
    ...extra,
  });

  it("convierte cada agencia en una sucursal enlazada a la cooperativa", () => {
    const schema = branchesSchema([agencia()]);
    const item = schema!.itemListElement[0]!.item;

    expect(item["@type"]).toBe("FinancialService");
    expect(item.name).toContain("Matriz Ambato");
    expect(item.parentOrganization).toEqual({ "@id": `${absoluteUrl("/")}#organization` });
  });

  it("omite las agencias sin dirección: no aportan nada a una búsqueda local", () => {
    expect(branchesSchema([agencia({ address: undefined })])).toBeNull();
  });

  it("devuelve null si no queda ninguna sucursal utilizable", () => {
    expect(branchesSchema([])).toBeNull();
  });

  it("incluye geo solo cuando hay coordenadas completas", () => {
    const sinGeo = branchesSchema([agencia({ lat: -1.24 })])!.itemListElement[0]!.item;
    expect(sinGeo).not.toHaveProperty("geo");

    const conGeo = branchesSchema([agencia({ lat: -1.24, lng: -78.62 })])!.itemListElement[0]!.item;
    expect(conGeo.geo).toEqual({
      "@type": "GeoCoordinates",
      latitude: -1.24,
      longitude: -78.62,
    });
  });

  it("numera las posiciones desde 1, como exige schema.org", () => {
    const schema = branchesSchema([agencia(), agencia({ id: "a2", name: "Pelileo" })]);
    expect(schema!.itemListElement.map((e) => e.position)).toEqual([1, 2]);
  });
});

describe("breadcrumbSchema", () => {
  it("construye la jerarquía con URLs absolutas y posiciones desde 1", () => {
    const schema = breadcrumbSchema([
      { name: "Inicio", path: "/" },
      { name: "Transparencia", path: "/transparencia" },
      { name: "Balances", path: "/transparencia/balances" },
    ]);

    expect(schema.itemListElement).toHaveLength(3);
    expect(schema.itemListElement[0]!.position).toBe(1);
    expect(schema.itemListElement[2]!.name).toBe("Balances");
    expect(schema.itemListElement[2]!.item).toMatch(/\/transparencia\/balances$/);
    expect(schema.itemListElement[2]!.item).toMatch(/^https?:\/\//);
  });
});

describe("jobPostingSchema", () => {
  const offer: JobOffer = { id: "1", slug: "asesor", title: "Asesor de crédito", requirements: [] };

  it("mínimo: título como descripción, sede de la matriz, sin campos vacíos", () => {
    const ld = jobPostingSchema(offer, "/nosotros/trabaja-con-nosotros");
    expect(ld["@type"]).toBe("JobPosting");
    expect(ld.description).toBe("Asesor de crédito");
    expect(ld.jobLocation.address.addressCountry).toBe("EC");
    expect(ld).not.toHaveProperty("employmentType");
    expect(ld).not.toHaveProperty("validThrough");
  });

  it("tipo y cierre se traducen a schema.org con la hora de Ecuador", () => {
    const ld = jobPostingSchema(
      { ...offer, type: "pasantia", closesAt: "2026-11-15", location: "Riobamba" },
      "/nosotros/trabaja-con-nosotros",
    );
    expect(ld).toMatchObject({
      employmentType: "INTERN",
      validThrough: "2026-11-15T23:59:59-05:00",
      jobLocation: { address: { addressLocality: "Riobamba" } },
    });
  });
});

describe("withoutBrandSuffix", () => {
  it("quita la marca del final del título del CMS, y nada más", () => {
    expect(withoutBrandSuffix("Gobernanza | Kullki Wasi")).toBe("Gobernanza");
    expect(withoutBrandSuffix("Gobernanza | COAC Kullki Wasi")).toBe("Gobernanza");
    expect(withoutBrandSuffix("Kullki Wasi en cifras")).toBe("Kullki Wasi en cifras");
  });

  it("pageMetadata no repite la marca", () => {
    expect(
      pageMetadata({ title: "Gobernanza | Kullki Wasi", description: "x", path: "/a" }).title,
    ).toBe("Gobernanza");
  });
});
