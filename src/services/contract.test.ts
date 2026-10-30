import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cacheLife, cacheTag } from "next/cache";
import { resetEnvCache } from "@/config/env";
import type { Populate } from "@/lib/strapi/query";
import { missingPopulate, readFixture, stubFetchWith, stubStrapiEnv } from "@/test/strapi-fixture";
import { HOME_POPULATE, getHomePage } from "./home.service";
import {
  NAVIGATION_POPULATE,
  NOT_FOUND_POPULATE,
  SITE_SETTINGS_POPULATE,
  getNavigation,
  getNotFoundPage,
  getSiteSettings,
} from "./site.service";
import {
  CATEGORY_PAGES,
  PRODUCT_POPULATE,
  SERVICE_POPULATE,
  getCategoryPage,
  getProductBySlug,
  getProducts,
  getServiceBySlug,
  getServices,
} from "./product.service";
import { AGENCY_POPULATE, getAgencies } from "./agency.service";
import { NEWS_DETAIL_POPULATE, getLatestNews, getNews, getNewsBySlug } from "./news.service";
import {
  ABOUT_POPULATE,
  CAREERS_POPULATE,
  GOVERNANCE_POPULATE,
  JOB_OFFER_POPULATE,
  SOCIAL_RESPONSIBILITY_POPULATE,
  getAboutPage,
  getCareersPage,
  getGovernancePage,
  getJobOffers,
  getSocialResponsibilityPage,
} from "./institutional.service";
import {
  COMPLAINTS_POPULATE,
  CONTACT_POPULATE,
  FAQ_POPULATE,
  FINANCIAL_EDUCATION_POPULATE,
  LEGAL_POPULATE,
  ONLINE_BANKING_POPULATE,
  getComplaintsPage,
  getContactPage,
  getFaqPage,
  getFinancialEducationPage,
  getLegalPage,
  getOnlineBankingPage,
} from "./support.service";
import {
  DOCUMENT_CATEGORY_POPULATE,
  RATE_SHEET_POPULATE,
  TRANSPARENCY_POPULATE,
  getDocumentCategories,
  getDocumentCategoryBySlug,
  getRateSheets,
  getTransparencyPage,
} from "./transparency.service";
import { SIMULATORS_POPULATE, getSimulatorsPage } from "./simulator.service";
import { getRatesConfig } from "./rates.service";
import { readFileSync } from "node:fs";

/**
 * Test de contrato de cada service contra la respuesta real de la fase 2:
 * valida el schema, mapea sin lanzar, declara su etiqueta de caché y su populate cubre
 * todo lo poblable que trae el fixture.
 */

interface Case {
  fixture: string;
  load: () => Promise<unknown>;
  populate: Record<string, Populate>;
  tags: string[];
  /** Campos `json` de Strapi, que son objetos pero no se pueblan. */
  json?: string[];
}

const CASES: Case[] = [
  { fixture: "home-page", load: getHomePage, populate: HOME_POPULATE, tags: ["home-page"] },
  {
    fixture: "site-settings",
    load: getSiteSettings,
    populate: SITE_SETTINGS_POPULATE,
    tags: ["site-settings"],
    json: ["phones", "social"],
  },
  {
    fixture: "navigation",
    load: getNavigation,
    populate: NAVIGATION_POPULATE,
    tags: ["navigation"],
  },
  {
    fixture: "not-found-page",
    load: getNotFoundPage,
    populate: NOT_FOUND_POPULATE,
    tags: ["not-found-page"],
  },
  ...(["savings", "credits", "investments", "services"] as const).map((kind) => ({
    fixture: CATEGORY_PAGES[kind].path.replace("/api/", ""),
    load: () => getCategoryPage(kind),
    populate: CATEGORY_PAGES[kind].populate,
    tags: [`${kind}-page`],
  })),
  { fixture: "about-page", load: getAboutPage, populate: ABOUT_POPULATE, tags: ["about-page"] },
  {
    fixture: "governance-page",
    load: getGovernancePage,
    populate: GOVERNANCE_POPULATE,
    tags: ["governance-page"],
  },
  {
    fixture: "social-responsibility-page",
    load: getSocialResponsibilityPage,
    populate: SOCIAL_RESPONSIBILITY_POPULATE,
    tags: ["social-responsibility-page"],
  },
  {
    fixture: "careers-page",
    load: getCareersPage,
    populate: CAREERS_POPULATE,
    tags: ["careers-page"],
  },
  {
    fixture: "contact-page",
    load: getContactPage,
    populate: CONTACT_POPULATE,
    tags: ["contact-page"],
  },
  {
    fixture: "complaints-page",
    load: getComplaintsPage,
    populate: COMPLAINTS_POPULATE,
    tags: ["complaints-page"],
  },
  { fixture: "faq-page", load: getFaqPage, populate: FAQ_POPULATE, tags: ["faq-page"] },
  {
    fixture: "financial-education-page",
    load: getFinancialEducationPage,
    populate: FINANCIAL_EDUCATION_POPULATE,
    tags: ["financial-education-page"],
  },
  {
    fixture: "online-banking-page",
    load: getOnlineBankingPage,
    populate: ONLINE_BANKING_POPULATE,
    tags: ["online-banking-page"],
  },
  {
    fixture: "legal-privacy",
    load: () => getLegalPage("privacy"),
    populate: LEGAL_POPULATE,
    tags: ["legal-privacy"],
  },
  {
    fixture: "legal-terms",
    load: () => getLegalPage("terms"),
    populate: LEGAL_POPULATE,
    tags: ["legal-terms"],
  },
  {
    fixture: "transparency-page",
    load: getTransparencyPage,
    populate: TRANSPARENCY_POPULATE,
    tags: ["transparency-page"],
  },
  {
    fixture: "simulators-page",
    load: getSimulatorsPage,
    populate: SIMULATORS_POPULATE,
    tags: ["simulators-page"],
  },

  // Colecciones
  {
    fixture: "products",
    load: () => getProducts(),
    populate: PRODUCT_POPULATE,
    tags: ["products"],
  },
  {
    fixture: "products",
    load: () => getProductBySlug("credit", "consumo"),
    populate: PRODUCT_POPULATE,
    tags: ["products", "product:consumo"],
  },
  { fixture: "services", load: getServices, populate: SERVICE_POPULATE, tags: ["services"] },
  {
    fixture: "services",
    load: () => getServiceBySlug("kullki-giro"),
    populate: SERVICE_POPULATE,
    tags: ["services", "service:kullki-giro"],
  },
  {
    fixture: "agencies",
    load: getAgencies,
    populate: AGENCY_POPULATE,
    tags: ["agencies"],
    json: ["services"],
  },
  { fixture: "news", load: () => getNews(), populate: NEWS_DETAIL_POPULATE, tags: ["news"] },
  { fixture: "news", load: () => getLatestNews(), populate: NEWS_DETAIL_POPULATE, tags: ["news"] },
  {
    fixture: "news",
    load: () => getNewsBySlug("x"),
    populate: NEWS_DETAIL_POPULATE,
    tags: ["news", "news:x"],
  },
  { fixture: "job-offers", load: getJobOffers, populate: JOB_OFFER_POPULATE, tags: ["jobs"] },
  {
    fixture: "document-categories",
    load: getDocumentCategories,
    populate: DOCUMENT_CATEGORY_POPULATE,
    tags: ["document-categories"],
  },
  {
    fixture: "document-categories",
    load: () => getDocumentCategoryBySlug("balances"),
    populate: DOCUMENT_CATEGORY_POPULATE,
    tags: ["document-categories", "document-category:balances"],
  },
  {
    fixture: "rate-sheets",
    load: getRateSheets,
    populate: RATE_SHEET_POPULATE,
    tags: ["rate-sheets"],
  },
];

beforeEach(() => {
  resetEnvCache();
  stubStrapiEnv();
  vi.mocked(cacheTag).mockClear();
  vi.mocked(cacheLife).mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe.each(CASES)("service de $fixture", ({ fixture, load, populate, tags, json }) => {
  it("valida y mapea el fixture real", async () => {
    stubFetchWith(fixture);
    await expect(load()).resolves.toBeDefined();
  });

  it("declara su etiqueta de caché y un cacheLife", async () => {
    stubFetchWith(fixture);
    await load();
    expect(vi.mocked(cacheTag).mock.calls.flat()).toEqual(expect.arrayContaining(tags));
    expect(cacheLife).toHaveBeenCalled();
  });

  it("su populate cubre todo lo poblable del fixture", () => {
    expect(missingPopulate(readFixture(fixture).data, populate, json)).toEqual([]);
  });
});

describe("missingPopulate", () => {
  it("señala un componente sin poblar y un hijo olvidado", () => {
    const withoutSlides = Object.fromEntries(
      Object.entries(HOME_POPULATE).filter(([key]) => key !== "slides"),
    );
    expect(missingPopulate(readFixture("home-page").data, withoutSlides)).toEqual(["slides"]);

    const shallow = { ...HOME_POPULATE, ctaBand: true as const };
    expect(missingPopulate(readFixture("home-page").data, shallow)).toEqual(["ctaBand.links"]);
  });
});

/**
 * Contra el Strapi real (`STRAPI_LIVE=1 pnpm test src/services`). Los fixtures prueban la
 * forma, pero no que Strapi acepte cada populate, filtro y orden: un campo mal escrito en un
 * populate responde 400 y eso solo se ve aquí. Lee los tokens de `.env.local`.
 */
describe.runIf(process.env.STRAPI_LIVE)("contra Strapi en vivo", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const env = readFileSync(".env.local", "utf8");
    for (const key of ["STRAPI_URL", "STRAPI_API_TOKEN"]) {
      const value = new RegExp(`^${key}=(.*)$`, "m").exec(env)?.[1]?.trim();
      if (value) vi.stubEnv(key, value);
    }
  });

  it.each(CASES)(
    "$fixture responde y mapea",
    async ({ load }) => {
      await expect(load()).resolves.toBeDefined();
    },
    30_000,
  );

  it("las tasas publicadas pasan la validación estricta", async () => {
    const rates = await getRatesConfig();
    expect(rates.available ? "ok" : rates.reason).toBe("ok");
  }, 30_000);
});
