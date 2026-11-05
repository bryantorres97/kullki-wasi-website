import { productHref, serviceHref } from "@/config/routes";
import { optionalText, text } from "@/lib/strapi/nullable";
import { toImage, toImages } from "@/lib/strapi/media";
import type {
  StrapiCategoryPage,
  StrapiCreditTerms,
  StrapiProduct,
  StrapiRequirementGroup,
  StrapiSavingsTerms,
  StrapiService,
} from "@/lib/strapi/schemas/product.schema";
import type { StrapiListItem } from "@/lib/strapi/schemas/primitives";
import type {
  CategoryPage,
  CreditTerms,
  Product,
  RequirementGroup,
  SavingsTerms,
  Service,
  ProductFact,
} from "@/types/domain/product";
import {
  compact,
  mapCtaBand,
  mapFaq,
  mapFeatures,
  mapLinks,
  mapPageHeader,
  mapSeo,
} from "./shared.mapper";

export function mapCategoryPage(raw: StrapiCategoryPage, fallbackTitle: string): CategoryPage {
  return {
    header: mapPageHeader(raw.header, fallbackTitle),
    intro: optionalText(raw.intro),
    processSteps: mapFeatures(raw.processSteps),
    benefits: mapFeatures(raw.benefits),
    rateTableNote: optionalText(raw.rateTableNote),
    faq: mapFaq(raw.faq),
    ctaBand: mapCtaBand(raw.ctaBand),
    seo: mapSeo(raw.seo),
  };
}

type Nullish<T> = T | null | undefined;

const texts = (items: Nullish<readonly Nullish<StrapiListItem>[]>): string[] =>
  (items ?? []).flatMap((i) => optionalText(i?.text) ?? []);

const finite = (n: Nullish<number>): number | undefined =>
  typeof n === "number" && Number.isFinite(n) ? n : undefined;

/**
 * Las condiciones de crédito solo se muestran completas: una ficha con tasa pero sin
 * montos invita a sacar conclusiones que la cooperativa no ha publicado.
 */
export function mapCreditTerms(raw: Nullish<StrapiCreditTerms>): CreditTerms | undefined {
  const annualRate = finite(raw?.annualRate);
  const minAmount = finite(raw?.minAmount);
  const maxAmount = finite(raw?.maxAmount);
  const maxTermMonths = finite(raw?.maxTermMonths);
  if (!raw || !annualRate || !minAmount || !maxAmount || !maxTermMonths || minAmount > maxAmount) {
    return undefined;
  }
  return {
    annualRate,
    minAmount,
    maxAmount,
    maxTermMonths,
    minTermMonths: finite(raw.minTermMonths) ?? 1,
    guarantee: optionalText(raw.guarantee),
    effectiveFrom: optionalText(raw.effectiveFrom),
  };
}

export function mapSavingsTerms(raw: Nullish<StrapiSavingsTerms>): SavingsTerms | undefined {
  if (!raw) return undefined;
  const terms: SavingsTerms = {
    annualRate: finite(raw.annualRate),
    openingAmount: finite(raw.openingAmount),
    maintenanceFee: finite(raw.maintenanceFee),
    minBalance: finite(raw.minBalance),
    withdrawalsPerMonth: finite(raw.withdrawalsPerMonth),
    effectiveFrom: optionalText(raw.effectiveFrom),
  };
  // Solo `effectiveFrom` no es información para el socio.
  const hasFigures = Object.entries(terms).some(
    ([k, v]) => k !== "effectiveFrom" && v !== undefined,
  );
  return hasFigures ? terms : undefined;
}

export function mapProductFact(raw: {
  label?: string | null;
  value?: string | null;
}): ProductFact | null {
  const label = optionalText(raw.label);
  const value = optionalText(raw.value);
  return label && value ? { label, value } : null;
}

export function mapRequirementGroup(raw: StrapiRequirementGroup): RequirementGroup | null {
  const title = optionalText(raw.title);
  const items = texts(raw.items);
  return title && items.length ? { title, items } : null;
}

/** Un producto sin `kind` no tiene ruta: no se puede mostrar. */
export function mapProduct(raw: StrapiProduct): Product | null {
  if (!raw.kind) return null;
  const name = text(raw.name, "Producto");
  const slug = text(raw.slug, raw.documentId);
  return {
    id: raw.documentId,
    slug,
    name,
    kind: raw.kind,
    href: productHref(raw.kind, slug),
    tagline: optionalText(raw.tagline),
    summary: optionalText(raw.summary),
    description: optionalText(raw.description),
    icon: optionalText(raw.icon),
    cover: toImage(raw.cover, name),
    logo: toImage(raw.logo, name),
    figure: optionalText(raw.figure),
    figureLabel: optionalText(raw.figureLabel),
    facts: compact(raw.facts, mapProductFact),
    benefits: texts(raw.benefits),
    requirements: compact(raw.requirements, mapRequirementGroup),
    conditions: texts(raw.conditions),
    creditTerms: raw.kind === "credit" ? mapCreditTerms(raw.creditTerms) : undefined,
    savingsTerms: raw.kind === "savings" ? mapSavingsTerms(raw.savingsTerms) : undefined,
    simulable: raw.simulable === true,
    audience: raw.audience ?? "todos",
    featured: raw.featured === true,
    faq: mapFaq(raw.faq),
    seo: mapSeo(raw.seo),
  };
}

export function mapService(raw: StrapiService): Service {
  const name = text(raw.name, "Servicio");
  const slug = text(raw.slug, raw.documentId);
  return {
    id: raw.documentId,
    slug,
    name,
    href: serviceHref(slug),
    summary: optionalText(raw.summary),
    description: optionalText(raw.description),
    logo: toImage(raw.logo, name),
    cover: toImage(raw.cover, name),
    partners: toImages(raw.partners),
    steps: mapFeatures(raw.steps),
    links: mapLinks(raw.links),
    seo: mapSeo(raw.seo),
  };
}
