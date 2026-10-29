import { bandIndex } from "./band-index";
import type { FinanceResult } from "./amortization";
import {
  investmentMinCapital,
  investmentMinDays,
  type InvestmentBands,
  type InvestmentSettings,
} from "./rates-config";

export interface InvestmentResult {
  capital: number;
  interestEarned: number;
  irf: number;
  totalToReceive: number;
  annualRate: number;
}

export interface InvestmentInput {
  capital: number;
  days: number;
}

/** Tasa nominal anual en % para un capital y plazo dados. */
export function investmentRate(
  bands: InvestmentBands,
  capital: number,
  days: number,
): number | null {
  const idxCapital = bandIndex(bands.capitalFrom, capital);
  const idxDays = bandIndex(bands.daysFrom, days);
  if (idxCapital === -1 || idxDays === -1) return null;
  return bands.rateMatrix[idxCapital]?.[idxDays] ?? null;
}

export function simulateInvestment(
  input: InvestmentInput,
  investment: InvestmentSettings,
): FinanceResult<InvestmentResult> {
  const { capital, days } = input;
  const minCapital = investmentMinCapital(investment);
  const minDays = investmentMinDays(investment);

  if (!Number.isFinite(capital) || capital < minCapital) {
    return {
      ok: false,
      error: `El monto mínimo de inversión es $${minCapital}.`,
    };
  }
  if (!Number.isInteger(days) || days < minDays) {
    return {
      ok: false,
      error: `El plazo debe ser un número entero de días, desde ${minDays} días.`,
    };
  }

  const annualRate = investmentRate(investment, capital, days);
  // Con cotas inferiores esto es inalcanzable tras las guardas de arriba salvo que la
  // matriz llegue incompleta; se deja como red de seguridad tipada en vez de un `!`.
  if (annualRate === null) {
    return { ok: false, error: "Capital o días fuera de rango." };
  }

  const tasa = annualRate / 100;

  // Interés simple, mismo orden de operaciones que la ruta original.
  const interestEarned = ((capital * tasa) / 365) * days;

  // IRF sobre los intereses solo para plazos menores al umbral de exención.
  const irf = days < investment.irf.exemptFromDays ? interestEarned * investment.irf.rate : 0;

  return {
    ok: true,
    value: {
      capital,
      interestEarned,
      irf,
      totalToReceive: capital + interestEarned - irf,
      annualRate,
    },
  };
}
