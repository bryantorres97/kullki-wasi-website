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

export const strapiPeriod = z.looseObject({
  ...component,
  label: str,
  documents: list(strapiAttachment),
});

export const documentCategorySchema = z.looseObject({
  ...entry,
  title: str,
  slug: str,
  description: str,
  icon: str,
  order: int,
  periods: list(strapiPeriod),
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

export type StrapiPeriod = z.infer<typeof strapiPeriod>;
export type StrapiDocumentCategory = z.infer<typeof documentCategorySchema>;
export type StrapiRateSheet = z.infer<typeof rateSheetSchema>;
