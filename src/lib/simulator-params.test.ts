import { describe, expect, it } from "vitest";
import { RATES_FIXTURE } from "@/lib/finance/__fixtures__/rates.fixture";
import {
  amountStep,
  defaultAmount,
  fitToProduct,
  investmentMaxDays,
  parseCreditParams,
  parseInvestmentParams,
  parseTab,
  simulatorQuery,
} from "./simulator-params";

const { credit, investment } = RATES_FIXTURE;
const q = (query: string) => new URLSearchParams(query);
const consumo = credit.products.find((p) => p.slug === "consumo")!;
const minorista = credit.products.find((p) => p.slug === "microcredito-minorista")!;

describe("parseTab", () => {
  it("crédito por defecto; inversión solo con tab=inversion", () => {
    expect(parseTab(q(""))).toBe("credito");
    expect(parseTab(q("tab=otra"))).toBe("credito");
    expect(parseTab(q("tab=inversion"))).toBe("inversion");
  });
});

describe("parseCreditParams", () => {
  it("respeta valores válidos de la URL", () => {
    expect(
      parseCreditParams(q("producto=consumo&monto=5000&plazo=24&sistema=alemana"), credit),
    ).toEqual({ product: "consumo", amount: 5000, term: 24, system: "alemana" });
  });

  it("sin parámetros usa el primer producto, un tercio del rango y 24 meses", () => {
    const first = credit.products[0]!;
    expect(parseCreditParams(q(""), credit)).toEqual({
      product: first.slug,
      amount: defaultAmount(first),
      term: 24,
      system: "francesa",
    });
  });

  it("producto desconocido → el primero; sistema desconocido → francesa", () => {
    const p = parseCreditParams(q("producto=no-existe&sistema=otro"), credit);
    expect(p.product).toBe(credit.products[0]!.slug);
    expect(p.system).toBe("francesa");
  });

  it("acota monto y plazo al producto y descarta basura", () => {
    expect(parseCreditParams(q("producto=consumo&monto=9999999&plazo=999"), credit)).toMatchObject({
      amount: consumo.maxAmount,
      term: consumo.maxTermMonths,
    });
    expect(parseCreditParams(q("producto=consumo&monto=-5&plazo=0"), credit)).toMatchObject({
      amount: consumo.minAmount,
      term: 1,
    });
    expect(parseCreditParams(q("producto=consumo&monto=abc&plazo="), credit)).toMatchObject({
      amount: defaultAmount(consumo),
      term: 24,
    });
  });

  it("plazo decimal se redondea", () => {
    expect(parseCreditParams(q("producto=consumo&plazo=24.6"), credit).term).toBe(25);
  });
});

describe("fitToProduct", () => {
  it("al cambiar a un producto con menos plazo, recorta", () => {
    expect(fitToProduct(minorista, credit, 50_000, 60)).toEqual({
      amount: minorista.maxAmount,
      term: minorista.maxTermMonths,
    });
  });
});

describe("amountStep / defaultAmount", () => {
  it("el monto inicial cae dentro del rango y en el paso", () => {
    for (const p of credit.products) {
      const a = defaultAmount(p);
      expect(a).toBeGreaterThanOrEqual(p.minAmount);
      expect(a).toBeLessThanOrEqual(p.maxAmount);
      expect(a % amountStep(p)).toBe(0);
    }
  });
});

describe("parseInvestmentParams", () => {
  it("respeta valores válidos", () => {
    expect(parseInvestmentParams(q("monto=10000&dias=181"), investment)).toEqual({
      capital: 10_000,
      days: 181,
    });
  });

  it("monto bajo el mínimo o ausente → 10 veces el mínimo; días fuera de rango se acotan", () => {
    expect(parseInvestmentParams(q("monto=10&dias=5"), investment)).toEqual({
      capital: 3000,
      days: 31,
    });
    expect(parseInvestmentParams(q("dias=99999"), investment).days).toBe(
      investmentMaxDays(investment),
    );
  });

  it("sin días, la cuarta banda", () => {
    expect(parseInvestmentParams(q(""), investment).days).toBe(investment.daysFrom[3]);
  });
});

describe("investmentMaxDays", () => {
  it("usa el tope del CMS o, sin él, un año más que la última banda", () => {
    expect(investmentMaxDays(investment)).toBe(720);
    const rest = { ...investment, maxDays: undefined };
    expect(investmentMaxDays(rest)).toBe(361 + 365);
  });
});

describe("simulatorQuery", () => {
  it("crédito omite tab y el sistema por defecto", () => {
    expect(
      simulatorQuery(
        "credito",
        { product: "consumo", amount: 5000, term: 24, system: "francesa" },
        undefined,
      ),
    ).toBe("producto=consumo&monto=5000&plazo=24");
  });

  it("ida y vuelta: lo que escribe es lo que se lee", () => {
    const c = { product: "consumo", amount: 7500, term: 36, system: "alemana" as const };
    expect(parseCreditParams(q(simulatorQuery("credito", c, undefined)), credit)).toEqual(c);
    const i = { capital: 25_000, days: 241 };
    const query = q(simulatorQuery("inversion", undefined, i));
    expect(parseTab(query)).toBe("inversion");
    expect(parseInvestmentParams(query, investment)).toEqual(i);
  });
});
