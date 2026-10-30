/**
 * Tipos y derivados de las tasas de interés.
 *
 * Ya NO es la fuente de verdad: los valores viven en Strapi (`product.creditTerms`,
 * `product.savingsTerms` y el single type `simulator-settings`), se validan con Zod en la
 * capa de datos y llegan aquí como un `RatesConfig`. Todo lo de este archivo son funciones
 * puras sobre ese objeto, así que las páginas y los simuladores derivan sus cifras de la
 * misma configuración y no pueden volver a discrepar entre sí.
 *
 * Los valores heredados del web-template quedan en `__fixtures__/rates.fixture.ts` (tests)
 * y en la semilla del CMS.
 */

// ───────────────────────────── Crédito ─────────────────────────────

export interface CreditProduct {
  /** Id que envía el formulario del simulador. */
  readonly id: string;
  readonly slug: string;
  readonly label: string;
  /** Tasa nominal anual, en porcentaje. */
  readonly annualRate: number;
  readonly minAmount: number;
  readonly maxAmount: number;
  readonly maxTermMonths: number;
}

export interface CreditSettings {
  readonly products: readonly CreditProduct[];
  /** Seguro de desgravamen: factor anual aplicado sobre el monto original. */
  readonly insuranceAnnualRate: number;
  readonly minTermMonths: number;
}

// ─────────────────────────── Inversión ───────────────────────────

/**
 * Bandas de la matriz de inversión.
 *
 * Solo cotas INFERIORES, en orden ascendente, a propósito: la implementación anterior
 * declaraba rangos cerrados con enteros (`<= 3000` y luego `>= 3001`), lo que dejaba huecos
 * y hacía que $3.000,50 se rechazara como "fuera de rango". Con cotas inferiores los huecos
 * son estructuralmente imposibles.
 */
export interface InvestmentBands {
  readonly capitalFrom: readonly number[];
  readonly daysFrom: readonly number[];
  /** Tasa nominal anual en %, indexada [bandaCapital][bandaDías]. */
  readonly rateMatrix: readonly (readonly number[])[];
}

export interface InvestmentSettings extends InvestmentBands {
  /** Impuesto a la Renta Financiero sobre intereses, exento desde `exemptFromDays`. */
  readonly irf: { readonly rate: number; readonly exemptFromDays: number };
  /** Plazo máximo en días que acepta la cooperativa (tope del deslizador). Opcional en el CMS. */
  readonly maxDays?: number;
}

export interface RatesConfig {
  /** Fecha ISO desde la que rigen las tasas. */
  readonly effectiveFrom: string;
  /** Procedencia regulatoria, para mostrar junto a las cifras. */
  readonly source: string;
  readonly credit: CreditSettings;
  readonly investment: InvestmentSettings;
}

export interface Range {
  min: number;
  max: number;
}

// ──────────── Derivados — las páginas de marketing leen SOLO esto ────────────

export function creditProductById(credit: CreditSettings, id: string): CreditProduct | undefined {
  return credit.products.find((p) => p.id === id);
}

const rangeOf = (values: readonly number[]): Range => ({
  min: Math.min(...values),
  max: Math.max(...values),
});

export function creditRateRange(credit: CreditSettings): Range {
  return rangeOf(credit.products.map((p) => p.annualRate));
}

export function creditAmountRange(credit: CreditSettings): Range {
  return {
    min: Math.min(...credit.products.map((p) => p.minAmount)),
    max: Math.max(...credit.products.map((p) => p.maxAmount)),
  };
}

export function creditMaxTermMonths(credit: CreditSettings): number {
  return Math.max(...credit.products.map((p) => p.maxTermMonths));
}

export function investmentRateRange(bands: InvestmentBands): Range {
  return rangeOf(bands.rateMatrix.flat());
}

/** Capital mínimo de inversión: la cota inferior de la primera banda. */
export function investmentMinCapital(bands: InvestmentBands): number {
  return bands.capitalFrom[0] ?? Number.POSITIVE_INFINITY;
}

/** Plazo mínimo de inversión en días: la cota inferior de la primera banda. */
export function investmentMinDays(bands: InvestmentBands): number {
  return bands.daysFrom[0] ?? Number.POSITIVE_INFINITY;
}

/**
 * Rango de tasas de una banda de días, entre todas las bandas de capital.
 * Lo usa `/productos/inversiones` para no anunciar una sola tasa donde hay un rango
 * que depende del monto.
 */
export function investmentRateRangeForDayBand(bands: InvestmentBands, dayBandIndex: number): Range {
  const column = bands.rateMatrix
    .map((row) => row[dayBandIndex])
    .filter((rate): rate is number => rate !== undefined);
  return rangeOf(column);
}

/** Etiqueta legible de una banda de días: "31 – 60 días", "361+ días". */
export function investmentDayBandLabel(bands: InvestmentBands, dayBandIndex: number): string {
  const from = bands.daysFrom[dayBandIndex];
  const next = bands.daysFrom[dayBandIndex + 1];
  if (from === undefined) return "";
  return next === undefined ? `${from}+ días` : `${from} – ${next - 1} días`;
}
