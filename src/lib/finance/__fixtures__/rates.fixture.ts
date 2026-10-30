import type { RatesConfig } from "../rates-config";

/**
 * Tasas heredadas del web-template (`config/rates.ts`, vigentes desde 2026-01-01).
 *
 * Fijan el golden master de `legacy-api-snapshot.json`: si cambian, los tests de
 * amortización e inversión dejan de coincidir al centavo. Son también los valores de la
 * semilla del CMS (fase 2.f); el cliente los afina después en Strapi, nunca aquí.
 */
export const RATES_FIXTURE: RatesConfig = {
  effectiveFrom: "2026-01-01",
  source: "Resolución JPRM · tasas máximas BCE",
  credit: {
    insuranceAnnualRate: 0.00773,
    minTermMonths: 1,
    products: [
      {
        id: "1",
        slug: "microcredito-acumulacion-ampliada",
        label: "Microcrédito Acumulación Ampliada",
        annualRate: 16.0,
        minAmount: 30_000,
        maxAmount: 100_000,
        maxTermMonths: 60,
      },
      {
        id: "2",
        slug: "consumo",
        label: "Consumo",
        annualRate: 15.5,
        minAmount: 300,
        maxAmount: 50_000,
        maxTermMonths: 60,
      },
      {
        id: "3",
        slug: "microcredito-acumulacion-simple",
        label: "Microcrédito Acumulación Simple",
        annualRate: 17.49,
        minAmount: 10_001,
        maxAmount: 30_000,
        maxTermMonths: 60,
      },
      {
        id: "4",
        slug: "microcredito-minorista",
        label: "Microcrédito Minorista",
        annualRate: 18.49,
        minAmount: 300,
        maxAmount: 10_000,
        maxTermMonths: 42,
      },
    ],
  },
  investment: {
    capitalFrom: [300, 3_001, 10_001, 20_001, 50_001],
    daysFrom: [31, 61, 91, 121, 181, 241, 361],
    rateMatrix: [
      // USD 300 – 3.000
      [3.0, 5.25, 5.5, 5.75, 6.0, 6.5, 7.0],
      // USD 3.001 – 10.000
      [3.0, 5.5, 5.75, 6.0, 6.25, 6.5, 7.0],
      // USD 10.001 – 20.000
      [3.0, 5.75, 6.0, 6.25, 6.5, 6.75, 7.25],
      // USD 20.001 – 50.000
      [3.0, 6.0, 6.25, 6.5, 6.75, 7.0, 7.25],
      // Más de 50.001
      [3.0, 6.25, 6.5, 6.75, 6.75, 7.0, 7.25],
    ],
    irf: { rate: 0.03, exemptFromDays: 180 },
    maxDays: 720,
  },
};
