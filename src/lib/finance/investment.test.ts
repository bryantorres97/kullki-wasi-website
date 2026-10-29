import { describe, it, expect } from "vitest";
import {
  simulateInvestment as simulate,
  investmentRate as rateFor,
  type InvestmentInput,
  type InvestmentResult,
} from "./investment";
import { investmentMinCapital, investmentMinDays, investmentRateRange } from "./rates-config";
import { RATES_FIXTURE } from "./__fixtures__/rates.fixture";
import legacySnapshot from "./__fixtures__/legacy-api-snapshot.json";

const INVESTMENT = RATES_FIXTURE.investment;
const INVESTMENT_CAPITAL_FROM = INVESTMENT.capitalFrom;
const INVESTMENT_DAYS_FROM = INVESTMENT.daysFrom;
const INVESTMENT_RATE_MATRIX = INVESTMENT.rateMatrix;
const INVESTMENT_MAX_RATE = investmentRateRange(INVESTMENT).max;
const INVESTMENT_MIN_CAPITAL = investmentMinCapital(INVESTMENT);
const INVESTMENT_MIN_DAYS = investmentMinDays(INVESTMENT);
const IRF = INVESTMENT.irf;
const simulateInvestment = (input: InvestmentInput) => simulate(input, INVESTMENT);
const investmentRate = (capital: number, days: number) => rateFor(INVESTMENT, capital, days);

function ok(result: ReturnType<typeof simulateInvestment>): InvestmentResult {
  if (!result.ok) throw new Error(`Se esperaba éxito, se obtuvo: ${result.error}`);
  return result.value;
}

describe("investmentRate — totalidad de bandas", () => {
  /**
   * El bug original: `obtenerIndiceCapital` declaraba rangos cerrados con enteros
   * (`<= 3000` y luego `>= 3001`), dejando huecos. $3.000,50 se rechazaba como
   * "Capital o días fuera de rango". Este barrido con paso 0,5 lo detecta.
   */
  it("siempre encuentra una tasa en todo el dominio válido (barrido con decimales)", () => {
    const sinTasa: string[] = [];

    for (let capital = INVESTMENT_MIN_CAPITAL; capital <= 200_000; capital += 0.5) {
      for (const days of [31, 60, 61, 90, 121, 180, 181, 240, 241, 360, 361, 400]) {
        if (investmentRate(capital, days) === null) sinTasa.push(`$${capital}/${days}d`);
      }
    }

    expect(sinTasa.slice(0, 10)).toEqual([]);
  });

  it("cubre los límites exactos que antes se rechazaban", () => {
    for (const capital of [3000.5, 10_000.99, 20_000.5, 50_000.01, 300.01]) {
      expect(investmentRate(capital, 90), `capital ${capital}`).not.toBeNull();
    }
  });

  it("devuelve null por debajo de los mínimos", () => {
    expect(investmentRate(INVESTMENT_MIN_CAPITAL - 0.01, 90)).toBeNull();
    expect(investmentRate(1000, INVESTMENT_MIN_DAYS - 1)).toBeNull();
    expect(investmentRate(NaN, 90)).toBeNull();
    expect(investmentRate(1000, NaN)).toBeNull();
  });

  it("la tasa nunca decrece al subir de banda de días con el mismo capital", () => {
    for (const capital of INVESTMENT_CAPITAL_FROM) {
      const tasas = INVESTMENT_DAYS_FROM.map((d) => investmentRate(capital, d)!);
      for (let i = 1; i < tasas.length; i++) {
        expect(tasas[i], `capital ${capital}, banda ${i}`).toBeGreaterThanOrEqual(tasas[i - 1]!);
      }
    }
  });

  it("la tasa máxima de la matriz es la que anuncian las páginas", () => {
    const maxReal = Math.max(...INVESTMENT_RATE_MATRIX.flat());
    expect(maxReal).toBe(INVESTMENT_MAX_RATE);
    // Guarda explícita: si alguien sube una tasa, este número debe revisarse en el copy.
    expect(INVESTMENT_MAX_RATE).toBe(7.25);
  });

  it("cada cota inferior de banda selecciona su propia banda", () => {
    INVESTMENT_CAPITAL_FROM.forEach((capital, idxCapital) => {
      INVESTMENT_DAYS_FROM.forEach((days, idxDays) => {
        expect(investmentRate(capital, days)).toBe(INVESTMENT_RATE_MATRIX[idxCapital]![idxDays]);
      });
    });
  });
});

describe("simulateInvestment — IRF e interés", () => {
  it(`aplica IRF por debajo de ${IRF.exemptFromDays} días y exonera desde ahí`, () => {
    const antes = ok(simulateInvestment({ capital: 1000, days: IRF.exemptFromDays - 1 }));
    const justo = ok(simulateInvestment({ capital: 1000, days: IRF.exemptFromDays }));
    const despues = ok(simulateInvestment({ capital: 1000, days: IRF.exemptFromDays + 1 }));

    expect(antes.irf).toBeGreaterThan(0);
    expect(justo.irf).toBe(0);
    expect(despues.irf).toBe(0);
  });

  it("el IRF es exactamente 3% de los intereses cuando aplica", () => {
    const r = ok(simulateInvestment({ capital: 5000, days: 120 }));
    expect(r.irf).toBeCloseTo(r.interestEarned * IRF.rate, 10);
  });

  it("totalToReceive = capital + intereses − IRF, siempre", () => {
    for (const capital of [300, 1000, 3000.5, 25_000, 100_000]) {
      for (const days of [31, 90, 179, 180, 365, 400]) {
        const r = ok(simulateInvestment({ capital, days }));
        expect(r.totalToReceive).toBeCloseTo(r.interestEarned - r.irf + capital, 8);
      }
    }
  });

  it("usa interés simple sobre base 365", () => {
    const capital = 10_000;
    const days = 365;
    const r = ok(simulateInvestment({ capital, days }));
    const esperado = ((capital * (r.annualRate / 100)) / 365) * days;
    expect(r.interestEarned).toBeCloseTo(esperado, 10);
  });

  it("los intereses crecen con el plazo dentro de la misma banda", () => {
    const a = ok(simulateInvestment({ capital: 1000, days: 31 }));
    const b = ok(simulateInvestment({ capital: 1000, days: 60 }));
    expect(b.interestEarned).toBeGreaterThan(a.interestEarned);
  });

  it("nunca devuelve valores no finitos", () => {
    for (const capital of [300, 50_000.01, 999_999]) {
      for (const days of [31, 180, 3650]) {
        const r = ok(simulateInvestment({ capital, days }));
        for (const [campo, valor] of Object.entries(r)) {
          expect(Number.isFinite(valor), `${campo}`).toBe(true);
        }
      }
    }
  });
});

describe("simulateInvestment — guardas de entrada", () => {
  it("rechaza capital por debajo del mínimo", () => {
    for (const capital of [0, 299, INVESTMENT_MIN_CAPITAL - 0.01, -5, NaN, Infinity]) {
      expect(simulateInvestment({ capital, days: 90 }).ok, `capital ${capital}`).toBe(false);
    }
  });

  it("rechaza plazos no enteros o por debajo del mínimo", () => {
    for (const days of [0, 30, 30.5, 90.5, -90, NaN, Infinity]) {
      expect(simulateInvestment({ capital: 1000, days }).ok, `days ${days}`).toBe(false);
    }
  });

  it("acepta el mínimo exacto", () => {
    const r = simulateInvestment({
      capital: INVESTMENT_MIN_CAPITAL,
      days: INVESTMENT_MIN_DAYS,
    });
    expect(r.ok).toBe(true);
  });

  it("acepta los montos con decimales que antes se rechazaban", () => {
    for (const capital of [3000.5, 10_000.99, 50_000.01]) {
      const r = simulateInvestment({ capital, days: 90 });
      expect(r.ok, `capital ${capital}`).toBe(true);
    }
  });
});

describe("simulateInvestment — golden master contra la API previa al refactor", () => {
  const casos = Object.entries(legacySnapshot.investments).filter(
    ([nombre, caso]) => !nombre.startsWith("BUG-") && caso.status === 200,
  );

  it("cubre al menos 8 casos válidos del snapshot", () => {
    expect(casos.length).toBeGreaterThanOrEqual(8);
  });

  for (const [nombre, caso] of casos) {
    it(`${nombre}: idéntico al output heredado`, () => {
      const req = caso.request as unknown as { amount: number; days: number };
      const r = ok(simulateInvestment({ capital: Number(req.amount), days: Number(req.days) }));
      const esperado = caso.body as unknown as InvestmentResult;

      expect(r.annualRate).toBe(esperado.annualRate);
      expect(r.capital).toBeCloseTo(esperado.capital, 6);
      expect(r.interestEarned).toBeCloseTo(esperado.interestEarned, 6);
      expect(r.irf).toBeCloseTo(esperado.irf, 6);
      expect(r.totalToReceive).toBeCloseTo(esperado.totalToReceive, 6);
    });
  }
});
