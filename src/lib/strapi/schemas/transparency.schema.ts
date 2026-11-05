import { z } from "zod";
import {
  bool,
  component,
  date,
  entry,
  int,
  list,
  markdown,
  opt,
  str,
  strapiAttachment,
  strapiMedia,
  strapiPageHeader,
  strapiSeo,
  strapiStat,
} from "./primitives";

export const transparencyPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  intro: markdown,
  indicators: list(strapiStat),
  indicatorsAsOf: date,
  ratesNote: markdown,
  seo: opt(strapiSeo),
});

export type StrapiTransparencyPage = z.infer<typeof transparencyPageSchema>;

export const documentSections = ["transparencia", "gobernanza"] as const;

/** `shared.subcategory`: un período («Enero 2026») o un apartado con sus archivos. */
export const strapiSubcategory = z.looseObject({
  ...component,
  title: str,
  description: str,
  date,
  documents: list(strapiAttachment),
});

export const documentCategorySchema = z.looseObject({
  ...entry,
  title: str,
  slug: str,
  description: str,
  icon: str,
  order: int,
  section: opt(z.enum(documentSections)),
  featured: bool,
  documents: list(strapiAttachment),
  subcategories: list(strapiSubcategory),
});

export const rateSheetKinds = ["tasas-activas", "tasas-pasivas", "tarifario", "costos"] as const;

export const rateSheetSchema = z.looseObject({
  ...entry,
  title: str,
  kind: opt(z.enum(rateSheetKinds)),
  effectiveFrom: date,
  file: opt(strapiMedia),
  note: str,
});

export type StrapiSubcategory = z.infer<typeof strapiSubcategory>;
export type StrapiDocumentCategory = z.infer<typeof documentCategorySchema>;
export type StrapiRateSheet = z.infer<typeof rateSheetSchema>;
