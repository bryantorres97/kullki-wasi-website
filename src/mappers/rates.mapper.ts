import { z } from "zod";
import type { CreditProduct, RatesConfig } from "@/lib/finance/rates-config";
import {
  strictCreditProduct,
  strictSimulatorSettings,
  type StrictCreditProduct,
  type StrictSimulatorSettings,
} from "@/lib/strapi/schemas/simulator.schema";
import type { RatesResult } from "@/types/domain/rates";

/**
 * `simulator-settings` + productos de crédito simulables → `RatesConfig` de `lib/finance`.
 *
 * Recibe `unknown` a propósito: el service no valida con `getStrapiData({ schema })`
 * porque eso lanzaría `StrapiContractError` y tumbaría la página entera. Aquí un fallo de
 * contrato se convierte en `{ available: false }` y la página se renderiza con el simulador
 * deshabilitado. Los errores de red sí se propagan: cachear "no disponible" durante horas
 * por un corte de un minuto sería peor que reintentar.
 */

const issuesOf = (error: z.ZodError, where: string) =>
  error.issues.map((i) => `${where}.${i.path.join(".") || "(raíz)"}: ${i.message}`);

const strictlyAscending = (values: readonly number[]) =>
  values.every((v, i) => i === 0 || v > values[i - 1]!);

/** Invariantes que el esquema no puede expresar campo a campo. */
export function ratesInvariantErrors(
  settings: StrictSimulatorSettings,
  products: readonly StrictCreditProduct[],
): string[] {
  const errors: string[] = [];
  const days = settings.investmentDaysFrom;
  const bands = settings.investmentBands;
  const capitalFrom = bands.map((b) => b.capitalFrom);

  if (products.length === 0) errors.push("no hay productos de crédito simulables publicados");

  const slugs = new Set<string>();
  for (const p of products) {
    const t = p.creditTerms;
    if (slugs.has(p.slug)) errors.push(`${p.slug}: slug repetido`);
    slugs.add(p.slug);
    if (t.minAmount >= t.maxAmount)
      errors.push(`${p.slug}: minAmount debe ser menor que maxAmount`);
    if ((t.minTermMonths ?? 1) > t.maxTermMonths) {
      errors.push(`${p.slug}: minTermMonths mayor que maxTermMonths`);
    }
  }

  if (!strictlyAscending(days)) errors.push("investmentDaysFrom debe ser estrictamente ascendente");
  if (!strictlyAscending(capitalFrom)) {
    errors.push("investmentBands.capitalFrom debe ser estrictamente ascendente");
  }
  bands.forEach((band, i) => {
    if (band.rates.length !== days.length) {
      errors.push(
        `investmentBands[${i}] tiene ${band.rates.length} tasas; se esperan ${days.length} (una por plazo)`,
      );
    }
  });
  if (capitalFrom[0] !== undefined && settings.minInvestment !== capitalFrom[0]) {
    errors.push(
      `minInvestment (${settings.minInvestment}) debe coincidir con la primera banda de capital (${capitalFrom[0]})`,
    );
  }
  const lastDays = days[days.length - 1];
  if (
    settings.maxInvestmentDays != null &&
    lastDays !== undefined &&
    settings.maxInvestmentDays < lastDays
  ) {
    errors.push(
      `maxInvestmentDays (${settings.maxInvestmentDays}) es menor que el último plazo (${lastDays})`,
    );
  }
  return errors;
}

function toCreditProduct(p: StrictCreditProduct): CreditProduct {
  return {
    // El slug es el id que envía el formulario: estable entre entornos, a diferencia del
    // `documentId`, y legible en la URL del simulador (`?producto=consumo`).
    id: p.slug,
    slug: p.slug,
    label: p.name,
    annualRate: p.creditTerms.annualRate,
    minAmount: p.creditTerms.minAmount,
    maxAmount: p.creditTerms.maxAmount,
    maxTermMonths: p.creditTerms.maxTermMonths,
  };
}

export function mapRatesConfig(rawSettings: unknown, rawProducts: unknown): RatesResult {
  const settings = strictSimulatorSettings.safeParse(rawSettings);
  const products = z.array(strictCreditProduct).safeParse(rawProducts);

  const issues = [
    ...(settings.success ? [] : issuesOf(settings.error, "simulator-settings")),
    ...(products.success ? [] : issuesOf(products.error, "products")),
  ];
  if (!settings.success || !products.success) return unavailable(issues);

  const invariants = ratesInvariantErrors(settings.data, products.data);
  if (invariants.length) return unavailable(invariants);

  const s = settings.data;
  const sorted = [...products.data].sort(
    (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.name.localeCompare(b.name, "es"),
  );

  const config: RatesConfig = {
    effectiveFrom: s.effectiveFrom,
    source: s.source.trim(),
    credit: {
      insuranceAnnualRate: s.insuranceAnnualRate,
      minTermMonths: Math.min(...sorted.map((p) => p.creditTerms.minTermMonths ?? 1)),
      products: sorted.map(toCreditProduct),
    },
    investment: {
      capitalFrom: s.investmentBands.map((b) => b.capitalFrom),
      daysFrom: s.investmentDaysFrom,
      rateMatrix: s.investmentBands.map((b) => b.rates),
      irf: { rate: s.irfRate, exemptFromDays: s.irfExemptFromDays },
      ...(s.maxInvestmentDays != null ? { maxDays: s.maxInvestmentDays } : {}),
    },
  };
  return { available: true, config };
}

function unavailable(issues: string[]): RatesResult {
  const reason = `Configuración de tasas inválida:\n${issues.map((i) => `  - ${i}`).join("\n")}`;
  // Visible en el log del build y del servidor: el simulador deshabilitado no debe pasar
  // desapercibido para quien edita las tasas.
  console.error(`🚨 [Tasas] ${reason}`);
  return { available: false, reason };
}
