import type { CtaBand, FaqItem, Feature, Image, Link, Markdown, PageHeader, Seo } from "./shared";

/** Índice de una familia de productos (ahorros, créditos, inversiones, servicios). */
export interface CategoryPage {
  header: PageHeader;
  intro?: Markdown;
  processSteps: Feature[];
  benefits: Feature[];
  rateTableNote?: string;
  faq: FaqItem[];
  ctaBand?: CtaBand;
  seo: Seo;
}

export type ProductKind = "savings" | "credit" | "investment";
export type ProductAudience = "personas" | "ninos" | "empresas" | "todos";

/**
 * Condiciones de crédito para MOSTRAR en la ficha. No es lo que usa el simulador: ese
 * recibe un `RatesConfig` validado de forma estricta (`rates.service`).
 */
export interface CreditTerms {
  annualRate: number;
  minAmount: number;
  maxAmount: number;
  maxTermMonths: number;
  minTermMonths: number;
  guarantee?: string;
  effectiveFrom?: string;
}

/** Todo opcional: una cuenta de ahorro puede no publicar tasa ni monto de apertura. */
export interface SavingsTerms {
  annualRate?: number;
  openingAmount?: number;
  maintenanceFee?: number;
  minBalance?: number;
  withdrawalsPerMonth?: number;
  effectiveFrom?: string;
}

/** Cifra clave de la ficha que no encaja en las condiciones tipadas. */
export interface ProductFact {
  label: string;
  value: string;
}

export interface RequirementGroup {
  title: string;
  items: string[];
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  kind: ProductKind;
  /** Ruta de la ficha: `/productos/creditos/consumo`. */
  href: string;
  tagline?: string;
  summary?: string;
  description?: Markdown;
  icon?: string;
  cover?: Image;
  logo?: Image;
  figure?: string;
  figureLabel?: string;
  facts: ProductFact[];
  benefits: string[];
  requirements: RequirementGroup[];
  conditions: string[];
  creditTerms?: CreditTerms;
  savingsTerms?: SavingsTerms;
  simulable: boolean;
  audience: ProductAudience;
  featured: boolean;
  faq: FaqItem[];
  seo: Seo;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  href: string;
  summary?: string;
  description?: Markdown;
  logo?: Image;
  cover?: Image;
  partners: Image[];
  steps: Feature[];
  links: Link[];
  seo: Seo;
}
