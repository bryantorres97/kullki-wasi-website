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
import { mapAgency, mapsHref, telHref } from "./agency.mapper";
import { isPromoActive, mapHomePage, mapProductHighlight } from "./home.mapper";
import {
  groupPeople,
  isJobOpen,
  mapAboutPage,
  mapCareersPage,
  mapGovernancePage,
  mapJobOffer,
  mapSocialResponsibilityPage,
} from "./institutional.mapper";
import {
  mapCategoryPage,
  mapCreditTerms,
  mapProduct,
  mapSavingsTerms,
  mapService,
} from "./product.mapper";
import { isRemovedPath } from "@/config/routes";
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

  it("la navegación del CMS no enlaza secciones retiradas (noticias)", () => {
    const nav = mapNavigation({
      main: [
        { label: "Noticias", href: "/noticias" },
        {
          label: "Nosotros",
          href: "/nosotros",
          children: [
            { label: "Gobernanza", href: "/nosotros/gobernanza" },
            { label: "Noticias", href: "/noticias" },
            { label: "Eventos", href: "/noticias?categoria=evento" },
          ],
        },
      ],
      footerColumns: [
        { title: "Cooperativa", links: [{ label: "Una noticia", href: "/noticias/feria/" }] },
        { title: "Atención", links: [{ label: "Contacto", href: "/contacto" }] },
      ],
      legalLinks: [{ label: "Términos", href: "/legal/terminos" }],
    } as never);
    expect(nav.main.map((i) => i.label)).toEqual(["Nosotros"]);
    expect(nav.main[0]!.children.map((l) => l.href)).toEqual(["/nosotros/gobernanza"]);
    // Una columna que se queda sin enlaces desaparece entera.
    expect(nav.footerColumns.map((c) => c.title)).toEqual(["Atención"]);
    expect(nav.legalLinks).toHaveLength(1);
    // Por segmento: una ruta que solo empieza igual no se descarta.
    expect(isRemovedPath("/noticias-cooperativas")).toBe(false);
    expect(isRemovedPath("/noticias#ultimas")).toBe(true);
  });

  it("ningún otro campo del CMS enlaza secciones retiradas", () => {
    const removed = "/noticias/becas-de-ingles-2026";
    expect(mapLink({ label: "Más información", href: removed } as never)).toBeNull();
    expect(mapProductHighlight({ title: "Becas", href: removed } as never)).toBeNull();
    const settings = mapSiteSettings({
      announcement: { active: true, text: "Aviso", href: removed },
    } as never);
    expect(settings.announcement).toEqual({ text: "Aviso", href: undefined });
  });

  it("un horario con la marca de la semilla no se publica", () => {
    const draft = mapSiteSettings({ schedule: "Lunes a viernes (TODO-CONTENIDO: confirmar)" } as never);
    expect(draft.schedule).toBeUndefined();
    expect(mapSiteSettings({ schedule: "Lunes a viernes 08:00-17:00" } as never).schedule).toBe(
      "Lunes a viernes 08:00-17:00",
    );
  });

  it("una iniciativa lleva sus puntos clave, imagen y enlace; un enlace sin destino se descarta", () => {
    const page = mapSocialResponsibilityPage({
      id: 1,
      documentId: "x",
      environmental: {
        title: "Prácticas Ambientales",
        highlights: [{ title: "Reciclaje", icon: "recycle" }, { description: "sin título" }],
        badge: { url: "/uploads/eco.png" },
        link: { label: "Conoce el Ahorro Ecológico", href: "/productos/ahorros/ahorro-ecologico" },
      },
      social: { title: "Balance Social", link: { label: "Sin destino" } },
    });
    expect(page.environmental?.highlights.map((h) => h.title)).toEqual(["Reciclaje"]);
    expect(page.environmental?.badge?.alt).toBe("Prácticas Ambientales");
    expect(page.environmental?.link?.href).toBe("/productos/ahorros/ahorro-ecologico");
    expect(page.social?.link).toBeUndefined();
    expect(page.social?.highlights).toEqual([]);
  });

  it("el curso recomendado exige título y destino; la etiqueta tiene reserva", () => {
    const base = { id: 1, documentId: "x" };
    expect(
      mapFinancialEducationPage({
        ...base,
        partnerCourse: { title: "Edúcate", url: "https://educate.cosede.gob.ec/" },
      }).partnerCourse?.linkLabel,
    ).toBe("Ir al sitio");
    expect(
      mapFinancialEducationPage({ ...base, partnerCourse: { title: "Sin destino" } }).partnerCourse,
    ).toBeUndefined();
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

  it("agencias: el enlace telefónico marca la extensión y acepta celulares", () => {
    expect(telHref("(03) 3731100 ext. 690")).toBe("tel:+59333731100,690");
    expect(telHref("(03) 2451204")).toBe("tel:+59332451204");
    expect(telHref("0994533433")).toBe("tel:+593994533433");
    expect(telHref("por confirmar")).toBeUndefined();
    expect(telHref(undefined)).toBeUndefined();
  });

  it("agencias: conserva la región natural si viene del CMS", () => {
    expect(mapAgency({ ...MINIMAL, zone: "galapagos" }).zone).toBe("galapagos");
    expect(mapAgency({ ...MINIMAL }).zone).toBeUndefined();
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
