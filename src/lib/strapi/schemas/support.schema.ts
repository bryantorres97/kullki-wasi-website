import { z } from "zod";
import {
  component,
  date,
  entry,
  int,
  list,
  markdown,
  opt,
  str,
  strapiAttachment,
  strapiCtaBand,
  strapiFaqItem,
  strapiFeature,
  strapiListItem,
  strapiMedia,
  strapiPageHeader,
  strapiSeo,
} from "./primitives";

/** Páginas de atención al socio: contacto, quejas, FAQ, educación, banca en línea, legales. */

export const contactPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  channels: list(strapiFeature),
  formIntro: str,
  seo: opt(strapiSeo),
});

export const complaintsPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  intro: markdown,
  steps: list(strapiFeature),
  maxResponseDays: int,
  legalBasis: markdown,
  alternativeChannels: list(strapiFeature),
  seo: opt(strapiSeo),
});

export const strapiFaqGroup = z.looseObject({
  ...component,
  title: str,
  items: list(strapiFaqItem),
});

export const faqPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  groups: list(strapiFaqGroup),
  seo: opt(strapiSeo),
});

export const strapiSecurityGuide = z.looseObject({
  ...component,
  title: str,
  icon: str,
  tips: list(strapiListItem),
});

export const strapiKidsSection = z.looseObject({
  ...component,
  title: str,
  body: markdown,
  media: opt(strapiMedia),
});

export const strapiPartnerCourse = z.looseObject({
  ...component,
  title: str,
  description: str,
  url: str,
  linkLabel: str,
});

export const financialEducationPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  intro: markdown,
  accessSteps: list(strapiFeature),
  signupUrl: str,
  partnerCourse: opt(strapiPartnerCourse),
  programs: list(strapiFeature),
  creditTips: list(strapiFeature),
  classroomUrl: str,
  securityGuides: list(strapiSecurityGuide),
  securityNote: str,
  glossary: list(strapiFaqItem),
  kidsSection: opt(strapiKidsSection),
  resources: list(strapiAttachment),
  seo: opt(strapiSeo),
});

export const onlineBankingPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  features: list(strapiFeature),
  securityTips: list(strapiFeature),
  securityNote: str,
  steps: list(strapiFeature),
  appScreens: list(strapiMedia),
  faq: list(strapiFaqItem),
  ctaBand: opt(strapiCtaBand),
  seo: opt(strapiSeo),
});

/** `legal-privacy` y `legal-terms`. */
export const legalPageSchema = z.looseObject({
  ...entry,
  title: str,
  body: markdown,
  updatedOn: date,
  seo: opt(strapiSeo),
});

export type StrapiContactPage = z.infer<typeof contactPageSchema>;
export type StrapiComplaintsPage = z.infer<typeof complaintsPageSchema>;
export type StrapiFaqGroup = z.infer<typeof strapiFaqGroup>;
export type StrapiFaqPage = z.infer<typeof faqPageSchema>;
export type StrapiSecurityGuide = z.infer<typeof strapiSecurityGuide>;
export type StrapiKidsSection = z.infer<typeof strapiKidsSection>;
export type StrapiFinancialEducationPage = z.infer<typeof financialEducationPageSchema>;
export type StrapiOnlineBankingPage = z.infer<typeof onlineBankingPageSchema>;
export type StrapiLegalPage = z.infer<typeof legalPageSchema>;
