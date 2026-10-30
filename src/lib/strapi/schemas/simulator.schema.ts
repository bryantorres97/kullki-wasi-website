import { z } from "zod";
import { entry, markdown, opt, strapiPageHeader, strapiSeo } from "./primitives";
import { creditSegments } from "./product.schema";

export const simulatorsPageSchema = z.looseObject({
  ...entry,
  header: opt(strapiPageHeader),
  disclaimer: markdown,
  creditHelp: markdown,
  investmentHelp: markdown,
  seo: opt(strapiSeo),
});

export type StrapiSimulatorsPage = z.infer<typeof simulatorsPageSchema>;

// ───────────────────────────── Tasas (estricto) ─────────────────────────────
//
// A diferencia del resto, estos esquemas son ESTRICTOS (fase 2.7): un campo desconocido, un
// número fuera de rango o un `null` donde el simulador necesita un valor invalidan toda la
// configuración. El simulador prefiere mostrarse "temporalmente no disponible" a calcular
// una cuota con datos parciales.

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "fecha YYYY-MM-DD");
const rate = z.number().gt(0).lt(100);
const money = z
  .union([
    z.number(),
    z
      .string()
      .regex(/^\d+(\.\d+)?$/)
      .transform(Number),
  ])
  .pipe(z.number().positive());

/** Metadatos que Strapi añade a toda entrada; se aceptan pero no se usan. */
const strapiMeta = {
  ...entry,
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  publishedAt: z.string().nullish(),
  locale: z.string().nullish(),
};

export const strictInvestmentBand = z.strictObject({
  id: z.number().optional(),
  capitalFrom: money,
  rates: z.array(rate).min(1),
});

export const strictSimulatorSettings = z.strictObject({
  ...strapiMeta,
  effectiveFrom: isoDate,
  source: z.string().trim().min(1),
  insuranceAnnualRate: z.number().min(0).lt(1),
  irfRate: z.number().min(0).lt(1),
  irfExemptFromDays: z.number().int().positive(),
  investmentDaysFrom: z.array(z.number().int().positive()).min(1),
  investmentBands: z.array(strictInvestmentBand).min(1),
  minInvestment: money,
  maxInvestmentDays: z.number().int().positive().nullish(),
  notes: z.string().nullish(),
});

export const strictCreditTerms = z.strictObject({
  id: z.number().optional(),
  annualRate: rate,
  minAmount: money,
  maxAmount: money,
  maxTermMonths: z.number().int().positive(),
  minTermMonths: z.number().int().positive().nullish(),
  segment: z.enum(creditSegments),
  guarantee: z.string().nullish(),
  effectiveFrom: isoDate,
});

/** Producto de crédito tal como lo pide `rates.service` (solo estos campos). */
export const strictCreditProduct = z.strictObject({
  ...strapiMeta,
  name: z.string().trim().min(1),
  slug: z.string().trim().min(1),
  order: z.number().int().nullish(),
  creditTerms: strictCreditTerms,
});

export type StrictSimulatorSettings = z.infer<typeof strictSimulatorSettings>;
export type StrictCreditProduct = z.infer<typeof strictCreditProduct>;
