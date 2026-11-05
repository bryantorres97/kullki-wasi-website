import { cacheLife, cacheTag } from "next/cache";
import { getStrapiData } from "@/lib/strapi/client";
import {
  ATTACHMENT,
  CTA_BAND,
  FAQ_ITEM,
  PLAIN,
  FEATURE,
  LIST_ITEM,
  MEDIA,
  PAGE_HEADER,
  SEO,
  endpoint,
  nested,
} from "@/lib/strapi/query";
import {
  complaintsPageSchema,
  contactPageSchema,
  faqPageSchema,
  financialEducationPageSchema,
  legalPageSchema,
  onlineBankingPageSchema,
} from "@/lib/strapi/schemas/support.schema";
import {
  mapComplaintsPage,
  mapContactPage,
  mapFaqPage,
  mapFinancialEducationPage,
  mapLegalPage,
  mapOnlineBankingPage,
} from "@/mappers/support.mapper";
import type {
  ComplaintsPage,
  ContactPage,
  FaqPage,
  FinancialEducationPage,
  LegalPage,
  OnlineBankingPage,
} from "@/types/domain/support";

export const CONTACT_POPULATE = { header: PAGE_HEADER, channels: FEATURE, seo: SEO };

export const COMPLAINTS_POPULATE = {
  header: PAGE_HEADER,
  steps: FEATURE,
  alternativeChannels: FEATURE,
  seo: SEO,
};

export const FAQ_POPULATE = {
  header: PAGE_HEADER,
  groups: nested({ items: FAQ_ITEM }),
  seo: SEO,
};

export const FINANCIAL_EDUCATION_POPULATE = {
  header: PAGE_HEADER,
  accessSteps: FEATURE,
  partnerCourse: PLAIN,
  programs: FEATURE,
  creditTips: FEATURE,
  glossary: FAQ_ITEM,
  securityGuides: nested({ tips: LIST_ITEM }),
  kidsSection: nested({ media: MEDIA }),
  resources: ATTACHMENT,
  seo: SEO,
};

export const ONLINE_BANKING_POPULATE = {
  header: PAGE_HEADER,
  features: FEATURE,
  securityTips: FEATURE,
  steps: FEATURE,
  appScreens: MEDIA,
  faq: FAQ_ITEM,
  ctaBand: CTA_BAND,
  seo: SEO,
};

export const LEGAL_POPULATE = { seo: SEO };

export async function getContactPage(): Promise<ContactPage> {
  "use cache";
  cacheTag("contact-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/contact-page", { populate: CONTACT_POPULATE }),
    {
      schema: contactPageSchema,
    },
  );
  return mapContactPage(data);
}

export async function getComplaintsPage(): Promise<ComplaintsPage> {
  "use cache";
  cacheTag("complaints-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/complaints-page", { populate: COMPLAINTS_POPULATE }),
    { schema: complaintsPageSchema },
  );
  return mapComplaintsPage(data);
}

export async function getFaqPage(): Promise<FaqPage> {
  "use cache";
  cacheTag("faq-page");
  cacheLife("hours");
  const { data } = await getStrapiData(endpoint("/api/faq-page", { populate: FAQ_POPULATE }), {
    schema: faqPageSchema,
  });
  return mapFaqPage(data);
}

export async function getFinancialEducationPage(): Promise<FinancialEducationPage> {
  "use cache";
  cacheTag("financial-education-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/financial-education-page", { populate: FINANCIAL_EDUCATION_POPULATE }),
    { schema: financialEducationPageSchema },
  );
  return mapFinancialEducationPage(data);
}

export async function getOnlineBankingPage(): Promise<OnlineBankingPage> {
  "use cache";
  cacheTag("online-banking-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/online-banking-page", { populate: ONLINE_BANKING_POPULATE }),
    { schema: onlineBankingPageSchema },
  );
  return mapOnlineBankingPage(data);
}

const LEGAL = {
  privacy: { path: "/api/legal-privacy", title: "Política de privacidad" },
  terms: { path: "/api/legal-terms", title: "Términos y condiciones" },
} as const;

export type LegalKind = keyof typeof LEGAL;

export async function getLegalPage(kind: LegalKind): Promise<LegalPage> {
  "use cache";
  cacheTag(`legal-${kind}`);
  cacheLife("hours");
  const { path, title } = LEGAL[kind];
  const { data } = await getStrapiData(endpoint(path, { populate: LEGAL_POPULATE }), {
    schema: legalPageSchema,
  });
  return mapLegalPage(data, title);
}
