import { z } from "zod";
import {
  bool,
  component,
  date,
  decimal,
  entry,
  float,
  int,
  list,
  markdown,
  opt,
  str,
  strapiCtaBand,
  strapiFaqItem,
  strapiFeature,
  strapiLink,
  strapiListItem,
  strapiMedia,
  strapiPageHeader,
  strapiSeo,
} from "./primitives";

export const strapiProductFact = z.looseObject({ ...component, label: str, value: str });

/**
 * Páginas índice de cada familia de productos: `savings-page`, `credits-page`,
 * `investments-page` y `services-page`. Comparten casi todo; un único esquema con los
 * campos de las cuatro (los que una no tiene simplemente no llegan).
 */
export const categoryPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  intro: markdown,
  processSteps: list(strapiFeature),
  benefits: list(strapiFeature),
  rateTableNote: str,
  faq: list(strapiFaqItem),
  ctaBand: opt(strapiCtaBand),
  seo: opt(strapiSeo),
});

export const productKinds = ["savings", "credit", "investment"] as const;

export const creditSegments = [
  "consumo",
  "microcredito-minorista",
  "microcredito-acumulacion-simple",
  "microcredito-acumulacion-ampliada",
  "vivienda",
  "comercial",
  "otro",
] as const;

export const productAudiences = ["personas", "ninos", "empresas", "todos"] as const;

export const strapiCreditTerms = z.looseObject({
  ...component,
  annualRate: float,
  minAmount: decimal,
  maxAmount: decimal,
  maxTermMonths: int,
  minTermMonths: int,
  segment: opt(z.enum(creditSegments)),
  guarantee: str,
  effectiveFrom: date,
});

export const strapiSavingsTerms = z.looseObject({
  ...component,
  annualRate: float,
  openingAmount: decimal,
  maintenanceFee: decimal,
  minBalance: decimal,
  withdrawalsPerMonth: int,
  effectiveFrom: date,
});

export const strapiRequirementGroup = z.looseObject({
  ...component,
  title: str,
  items: list(strapiListItem),
});

export const productSchema = z.looseObject({
  ...entry,
  name: str,
  slug: str,
  kind: opt(z.enum(productKinds)),
  tagline: str,
  summary: str,
  description: markdown,
  icon: str,
  cover: opt(strapiMedia),
  logo: opt(strapiMedia),
  figure: str,
  figureLabel: str,
  facts: list(strapiProductFact),
  benefits: list(strapiListItem),
  requirements: list(strapiRequirementGroup),
  conditions: list(strapiListItem),
  creditTerms: opt(strapiCreditTerms),
  savingsTerms: opt(strapiSavingsTerms),
  simulable: bool,
  audience: opt(z.enum(productAudiences)),
  featured: bool,
  order: int,
  faq: list(strapiFaqItem),
  seo: opt(strapiSeo),
});

export const serviceSchema = z.looseObject({
  ...entry,
  name: str,
  slug: str,
  summary: str,
  description: markdown,
  logo: opt(strapiMedia),
  cover: opt(strapiMedia),
  partners: list(strapiMedia),
  steps: list(strapiFeature),
  links: list(strapiLink),
  order: int,
  seo: opt(strapiSeo),
});

export type StrapiCategoryPage = z.infer<typeof categoryPageSchema>;
export type StrapiCreditTerms = z.infer<typeof strapiCreditTerms>;
export type StrapiSavingsTerms = z.infer<typeof strapiSavingsTerms>;
export type StrapiRequirementGroup = z.infer<typeof strapiRequirementGroup>;
export type StrapiProduct = z.infer<typeof productSchema>;
export type StrapiService = z.infer<typeof serviceSchema>;
