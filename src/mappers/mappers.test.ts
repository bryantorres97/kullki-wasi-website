import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ZodType } from "zod";
import { resetEnvCache } from "@/config/env";
import { agencySchema } from "@/lib/strapi/schemas/agency.schema";
import { homePageSchema } from "@/lib/strapi/schemas/home-page.schema";
import {
  aboutPageSchema,
  careersPageSchema,
  governancePageSchema,
  jobOfferSchema,
  socialResponsibilityPageSchema,
} from "@/lib/strapi/schemas/institutional.schema";
import { newsArticleSchema } from "@/lib/strapi/schemas/news.schema";
import {
  categoryPageSchema,
  productSchema,
  serviceSchema,
} from "@/lib/strapi/schemas/product.schema";
import { simulatorsPageSchema } from "@/lib/strapi/schemas/simulator.schema";
import {
  navigationSchema,
  notFoundPageSchema,
  siteSettingsSchema,
} from "@/lib/strapi/schemas/site.schema";
import {
  complaintsPageSchema,
  contactPageSchema,
  faqPageSchema,
  financialEducationPageSchema,
  legalPageSchema,
  onlineBankingPageSchema,
} from "@/lib/strapi/schemas/support.schema";
import {
  documentCategorySchema,
  rateSheetSchema,
  transparencyPageSchema,
} from "@/lib/strapi/schemas/transparency.schema";
import { stubStrapiEnv } from "@/test/strapi-fixture";
import { mapAgency, mapsHref } from "./agency.mapper";
import { isPromoActive, mapHomePage } from "./home.mapper";
import {
  groupPeople,
  isJobOpen,
  mapAboutPage,
  mapCareersPage,
  mapGovernancePage,
  mapJobOffer,
  mapSocialResponsibilityPage,
} from "./institutional.mapper";
import { mapNewsArticle } from "./news.mapper";
import {
  mapCategoryPage,
  mapCreditTerms,
  mapProduct,
  mapSavingsTerms,
  mapService,
} from "./product.mapper";
import { mapLink, mapAttachment, youtubeIdFrom } from "./shared.mapper";
import { mapSimulatorsPage } from "./simulator.mapper";
import {
  mapNavigation,
  mapNotFoundPage,
  mapPhones,
  mapSiteSettings,
  mapSocial,
  toE164,
} from "./site.mapper";
import {
  mapComplaintsPage,
  mapContactPage,
  mapFaqGroups,
  mapFaqPage,
  mapFinancialEducationPage,
  mapLegalPage,
  mapOnlineBankingPage,
} from "./support.mapper";
import { mapDocumentCategory, mapRateSheet, mapTransparencyPage } from "./transparency.mapper";

beforeEach(() => {
  resetEnvCache();
  stubStrapiEnv();
});
afterEach(() => vi.unstubAllEnvs());

/**
 * Lo que puede llegar de un panel recién creado o a medio llenar. Ningún mapper debe lanzar:
 * (a) el payload completo lo cubren los tests de contrato de `services/`; aquí (b) el mínimo
 * `{ id, documentId }` y (c) todas las listas y componentes en `null`.
 */
const CASES: [string, ZodType, (raw: never) => unknown][] = [
  ["home-page", homePageSchema, mapHomePage],
  ["site-settings", siteSettingsSchema, mapSiteSettings],
  ["navigation", navigationSchema, mapNavigation],
  ["not-found-page", notFoundPageSchema, mapNotFoundPage],
  ["category-page", categoryPageSchema, (r: never) => mapCategoryPage(r, "Ahorros")],
  ["product", productSchema, mapProduct],
  ["service", serviceSchema, mapService],
  ["about-page", aboutPageSchema, mapAboutPage],
  ["governance-page", governancePageSchema, mapGovernancePage],
  ["social-responsibility-page", socialResponsibilityPageSchema, mapSocialResponsibilityPage],
  ["careers-page", careersPageSchema, mapCareersPage],
  ["job-offer", jobOfferSchema, mapJobOffer],
  ["contact-page", contactPageSchema, mapContactPage],
  ["complaints-page", complaintsPageSchema, mapComplaintsPage],
  ["faq-page", faqPageSchema, mapFaqPage],
  ["financial-education-page", financialEducationPageSchema, mapFinancialEducationPage],
  ["online-banking-page", onlineBankingPageSchema, mapOnlineBankingPage],
  ["legal", legalPageSchema, (r: never) => mapLegalPage(r, "Privacidad")],
  ["transparency-page", transparencyPageSchema, mapTransparencyPage],
  ["document-category", documentCategorySchema, mapDocumentCategory],
  ["rate-sheet", rateSheetSchema, mapRateSheet],
  ["simulators-page", simulatorsPageSchema, mapSimulatorsPage],
  ["agency", agencySchema, mapAgency],
  ["news", newsArticleSchema, mapNewsArticle],
];

const MINIMAL = { id: 1, documentId: "abc123" };

/** Todos los campos que el esquema declara, en `null`. */
function allNull(schema: ZodType): Record<string, null> {
  const shape = (schema as unknown as { shape?: Record<string, unknown> }).shape ?? {};
  return Object.fromEntries(Object.keys(shape).map((k) => [k, null]));
}

describe.each(CASES)("%s", (_name, schema, map) => {
  it("payload mínimo { id, documentId }: valida y mapea sin lanzar", () => {
    const parsed = schema.parse(MINIMAL);
    expect(() => map(parsed as never)).not.toThrow();
  });

  it("todo en null: valida y mapea sin lanzar", () => {
    const parsed = schema.parse({ ...allNull(schema), ...MINIMAL });
    expect(() => map(parsed as never)).not.toThrow();
  });
});

describe("mapeos con reglas propias", () => {
  it("descarta enlaces sin destino y marca externos los absolutos", () => {
    expect(mapLink({ label: "Ir", href: "  " })).toBeNull();
    expect(mapLink({ label: "", href: "/x" })).toBeNull();
    expect(
      mapLink({ label: "Facebook", href: "https://facebook.com/x", isExternal: false }),
    ).toMatchObject({
      external: true,
      variant: "primary",
    });
  });

  it("acepta una URL de YouTube donde se esperaba el id", () => {
    expect(youtubeIdFrom("dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeIdFrom("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toBe("dQw4w9WgXcQ");
    expect(youtubeIdFrom("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeIdFrom("no es un video")).toBeUndefined();
  });

  it("un adjunto sin archivo ni URL se descarta; con archivo, URL absoluta y extensión", () => {
    expect(mapAttachment({ title: "Balance" })).toBeNull();
    expect(
      mapAttachment({ title: "Balance", file: { url: "/uploads/b.pdf", ext: ".PDF" } }),
    ).toEqual({
      title: "Balance",
      date: undefined,
      href: "http://localhost:1337/uploads/b.pdf",
      ext: "pdf",
      external: false,
    });
  });

  it("portada: descarta diapositivas sin imagen, popup solo si está activo, intervalo mínimo", () => {
    const home = mapHomePage({
      ...MINIMAL,
      slides: [{ heading: "Sin imagen" }, { heading: "Con imagen", image: { url: "/a.jpg" } }],
      popup: { url: "/p.jpg" },
      popupActive: false,
      slideIntervalMs: 500,
    });
    expect(home.slides.map((s) => s.heading)).toEqual(["Con imagen"]);
    expect(home.popup).toBeUndefined();
    expect(home.slideIntervalMs).toBe(4000);
  });

  it("vigencia de promos por fecha", () => {
    const promo = {
      title: "P",
      links: [],
      startsAt: "2026-01-01T00:00:00Z",
      endsAt: "2026-02-01T00:00:00Z",
    };
    expect(isPromoActive(promo, new Date("2026-01-15"))).toBe(true);
    expect(isPromoActive(promo, new Date("2026-03-01"))).toBe(false);
    expect(isPromoActive({ title: "P", links: [] }, new Date())).toBe(true);
  });

  it("teléfonos y redes del json de site-settings, con reserva si llegan vacíos", () => {
    expect(toE164("(03) 282-1090")).toBe("+59332821090");
    expect(mapPhones([{ number: "(03) 282-1090" }, { label: "roto" }, "x"])).toEqual([]);
    expect(mapPhones([{ number: "(03) 282-1090", label: "Matriz" }])).toEqual([
      { label: "Matriz", number: "(03) 282-1090", e164: "+59332821090" },
    ]);
    expect(
      mapSocial({ facebook: "https://fb.com/k", myspace: "https://x", x: "javascript:alert(1)" }),
    ).toEqual([{ network: "facebook", url: "https://fb.com/k" }]);
    const empty = mapSiteSettings({ ...MINIMAL });
    expect(empty.phones.length).toBeGreaterThan(0);
    expect(empty.social.length).toBeGreaterThan(0);
  });

  it("agrupa gobernanza por órgano en orden institucional", () => {
    const groups = groupPeople([
      { name: "C", role: "Vocal", body: "consejo-vigilancia", order: 1 },
      { name: "B", role: "Vocal", body: "consejo-administracion", order: 2 },
      { name: "A", role: "Presidente", body: "consejo-administracion", order: 1 },
      { name: "", role: "Sin nombre", body: "gerencia" },
    ]);
    expect(groups.map((g) => [g.body, g.people.map((p) => p.name)])).toEqual([
      ["consejo-administracion", ["A", "B"]],
      ["consejo-vigilancia", ["C"]],
    ]);
  });

  it("FAQ: slugs estables y únicos, grupos vacíos fuera", () => {
    const groups = mapFaqGroups([
      { title: "Créditos", items: [{ question: "¿Qué?", answer: "Esto." }] },
      { title: "Créditos", items: [{ question: "¿Y?", answer: "Aquello." }] },
      { title: "Vacío", items: [] },
    ]);
    expect(groups.map((g) => g.slug)).toEqual(["creditos", "creditos-2"]);
  });

  it("producto sin `kind` se descarta; las condiciones de crédito solo completas", () => {
    expect(mapProduct({ ...MINIMAL })).toBeNull();
    expect(mapCreditTerms({ annualRate: 15, minAmount: 300 })).toBeUndefined();
    expect(
      mapCreditTerms({ annualRate: 15, minAmount: 500, maxAmount: 300, maxTermMonths: 12 }),
    ).toBeUndefined();
    expect(mapSavingsTerms({ effectiveFrom: "2026-01-01" })).toBeUndefined();
    expect(mapSavingsTerms({ maintenanceFee: 0 })).toMatchObject({ maintenanceFee: 0 });
    expect(mapProduct({ ...MINIMAL, kind: "credit", slug: "consumo" })?.href).toBe(
      "/productos/creditos/consumo",
    );
  });

  it("agencias: coordenadas en texto o con coma, y nunca media coordenada", () => {
    expect(mapAgency({ ...MINIMAL, lat: "-1,2417", lng: "-78.6197" })).toMatchObject({
      lat: -1.2417,
      lng: -78.6197,
    });
    const half = mapAgency({ ...MINIMAL, lat: -1.24, lng: null });
    expect(half.lat).toBeUndefined();
    expect(half.lng).toBeUndefined();
    expect(mapAgency({ ...MINIMAL, lat: 200, lng: 10 }).lat).toBeUndefined();
  });

  it("enlace a Google Maps: el del panel, luego coordenadas, luego dirección", () => {
    expect(mapsHref({ name: "A", googleMapsUrl: "https://maps.app.goo.gl/x" })).toBe(
      "https://maps.app.goo.gl/x",
    );
    expect(mapsHref({ name: "A", lat: -1.2, lng: -78.6 })).toBe(
      "https://www.google.com/maps/search/?api=1&query=-1.2,-78.6",
    );
    expect(mapsHref({ name: "Matriz", address: "Av. 12 de Noviembre", city: "Ambato" })).toContain(
      encodeURIComponent("Matriz, Av. 12 de Noviembre, Ambato, Ecuador"),
    );
    expect(mapsHref({ name: "A" })).toBeUndefined();
  });

  it("noticia sin fecha usa publishedAt; categoría por defecto", () => {
    const n = mapNewsArticle({ ...MINIMAL, publishedAt: "2026-05-02T10:00:00Z" } as never);
    expect(n.publishedOn).toBe("2026-05-02");
    expect(n.categoryLabel).toBe("Noticia");
    expect(n.href).toBe("/noticias/abc123");
  });

  it("ofertas: el día de cierre todavía cuenta como abierta", () => {
    const offer = mapJobOffer({ ...MINIMAL, title: "Cajero", closesAt: "2026-10-29" })!;
    expect(isJobOpen(offer, "2026-10-29")).toBe(true);
    expect(isJobOpen(offer, "2026-10-30")).toBe(false);
  });

  it("hojas de tasas sin archivo se descartan", () => {
    expect(mapRateSheet({ ...MINIMAL, kind: "tarifario" })).toBeNull();
    expect(
      mapRateSheet({
        ...MINIMAL,
        kind: "tarifario",
        file: { url: "https://cdn/t.pdf", ext: ".pdf" },
      }),
    ).toMatchObject({
      title: "Tarifario de servicios",
      ext: "pdf",
    });
  });
});
