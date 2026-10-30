import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RATES_FIXTURE } from "@/lib/finance/__fixtures__/rates.fixture";
import { simulateCredit } from "@/lib/finance/amortization";
import { simulateInvestment } from "@/lib/finance/investment";
import { readFixture } from "@/test/strapi-fixture";
import { mapRatesConfig } from "./rates.mapper";

/**
 * Las tasas de la semilla son las del sitio heredado. Si el mapeo Strapi → `RatesConfig`
 * es correcto, el resultado tiene que ser el mismo `RATES_FIXTURE` que fija el golden master
 * de `lib/finance`, salvo dos diferencias deliberadas: el id del producto es ahora su slug,
 * y la semilla añade Credi Avanza.
 */

type Raw = Record<string, unknown> & { creditTerms?: Record<string, unknown> };

/** Lo que devuelve `SIMULABLE_CREDITS_ENDPOINT`: solo `name`, `slug`, `order` y los términos. */
function simulableCredits(): Raw[] {
  const products = readFixture("products").data as Raw[];
  return products
    .filter((p) => p.kind === "credit" && p.simulable === true)
    .map(({ id, documentId, name, slug, order, creditTerms }) => ({
      id,
      documentId,
      name,
      slug,
      order,
      creditTerms,
    }));
}

const settings = () => structuredClone(readFixture("simulator-settings").data) as Raw;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("mapRatesConfig con los fixtures de la fase 2", () => {
  const result = mapRatesConfig(settings(), simulableCredits());
  if (!result.available) throw new Error(result.reason);
  const { config } = result;

  it("reproduce la configuración de inversión heredada exacta", () => {
    expect(config.investment).toEqual(RATES_FIXTURE.investment);
    expect(config.effectiveFrom).toBe(RATES_FIXTURE.effectiveFrom);
    expect(config.source).toBe(RATES_FIXTURE.source);
  });

  it("reproduce los cuatro créditos heredados, con el slug como id", () => {
    expect(config.credit.insuranceAnnualRate).toBe(RATES_FIXTURE.credit.insuranceAnnualRate);
    expect(config.credit.minTermMonths).toBe(RATES_FIXTURE.credit.minTermMonths);
    for (const legacy of RATES_FIXTURE.credit.products) {
      const mapped = config.credit.products.find((p) => p.slug === legacy.slug);
      // La etiqueta es contenido (la semilla dice "Crédito de Consumo"); las cifras no.
      expect(mapped).toEqual({ ...legacy, id: legacy.slug, label: mapped?.label });
    }
    expect(config.credit.products.map((p) => p.slug)).toContain("credi-avanza");
  });

  it("calcula al centavo lo mismo que el fixture heredado", () => {
    for (const legacy of RATES_FIXTURE.credit.products) {
      const input = { amount: legacy.minAmount, termMonths: 12, amortizationId: "1" };
      const before = simulateCredit({ ...input, creditTypeId: legacy.id }, RATES_FIXTURE.credit);
      const after = simulateCredit({ ...input, creditTypeId: legacy.slug }, config.credit);
      expect(after).toEqual(before);
    }
    const inv = { capital: 12_345, days: 200 };
    expect(simulateInvestment(inv, config.investment)).toEqual(
      simulateInvestment(inv, RATES_FIXTURE.investment),
    );
  });

  it("ordena los créditos por `order` del panel", () => {
    const orders = simulableCredits()
      .map((p) => [p.slug, p.order] as const)
      .sort((a, b) => Number(a[1]) - Number(b[1]))
      .map(([slug]) => slug);
    expect(config.credit.products.map((p) => p.slug)).toEqual(orders);
  });
});

describe("mapRatesConfig rechaza datos parciales en vez de inventar", () => {
  const expectUnavailable = (s: unknown, p: unknown, fragment: string) => {
    const result = mapRatesConfig(s, p);
    expect(result.available).toBe(false);
    if (!result.available) expect(result.reason).toContain(fragment);
  };

  it("una banda con una tasa de menos", () => {
    const s = settings();
    (s.investmentBands as { rates: number[] }[])[2]!.rates.pop();
    expectUnavailable(s, simulableCredits(), "investmentBands[2] tiene 6 tasas");
  });

  it("bandas de capital desordenadas", () => {
    const s = settings();
    (s.investmentBands as unknown[]).reverse();
    expectUnavailable(s, simulableCredits(), "capitalFrom debe ser estrictamente ascendente");
  });

  it("una tasa nula en un crédito", () => {
    const p = simulableCredits();
    p[0]!.creditTerms!.annualRate = null;
    expectUnavailable(settings(), p, "products.0.creditTerms.annualRate");
  });

  it("montos invertidos", () => {
    const p = simulableCredits();
    p[1]!.creditTerms!.minAmount = 999_999;
    expectUnavailable(settings(), p, "minAmount debe ser menor que maxAmount");
  });

  it("un campo desconocido (esquema estricto)", () => {
    expectUnavailable({ ...settings(), campoNuevo: 1 }, simulableCredits(), "campoNuevo");
  });

  it("minInvestment distinto de la primera banda", () => {
    expectUnavailable(
      { ...settings(), minInvestment: 500 },
      simulableCredits(),
      "minInvestment (500)",
    );
  });

  it("sin productos simulables", () => {
    expectUnavailable(settings(), [], "no hay productos de crédito simulables");
  });

  it("acepta decimales que Postgres devuelva como texto", () => {
    const p = simulableCredits();
    p[0]!.creditTerms!.minAmount = "300.00";
    p[0]!.creditTerms!.maxAmount = "50000.00";
    const result = mapRatesConfig(settings(), p);
    expect(result.available).toBe(true);
  });
});
