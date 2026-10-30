import type { AmortizationKind } from "@/lib/finance/amortization";
import {
  investmentMinCapital,
  investmentMinDays,
  type CreditProduct,
  type CreditSettings,
  type InvestmentSettings,
} from "@/lib/finance/rates-config";

/**
 * Parámetros de `/simuladores` en la URL (`?tab=credito&producto=consumo&monto=5000&plazo=24
 * &sistema=francesa`, `?tab=inversion&monto=10000&dias=181`). Se validan contra el
 * `RatesConfig` recibido: un valor fuera de rango o desconocido se sustituye por uno por
 * defecto, nunca rompe la página. Funciones puras: las usan la página y los tests.
 */

export type SimulatorTab = "credito" | "inversion";

export interface CreditParams {
  product: string;
  amount: number;
  term: number;
  system: AmortizationKind;
}

export interface InvestmentParams {
  capital: number;
  days: number;
}

type Search = { get(name: string): string | null };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Número de la URL o `undefined` si falta o no es un número finito. */
function num(search: Search, key: string): number | undefined {
  const raw = search.get(key);
  if (raw === null || raw.trim() === "") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? n : undefined;
}

export function parseTab(search: Search): SimulatorTab {
  return search.get("tab") === "inversion" ? "inversion" : "credito";
}

/** Paso del monto según la amplitud del rango del producto (100, 500 o 1.000). */
export function amountStep(product: Pick<CreditProduct, "minAmount" | "maxAmount">): number {
  const span = product.maxAmount - product.minAmount;
  return span > 50_000 ? 1_000 : span > 10_000 ? 500 : 100;
}

/** Monto inicial: un tercio del rango, redondeado al paso. */
export function defaultAmount(product: Pick<CreditProduct, "minAmount" | "maxAmount">): number {
  const step = amountStep(product);
  const raw = product.minAmount + (product.maxAmount - product.minAmount) / 3;
  return clamp(Math.round(raw / step) * step, product.minAmount, product.maxAmount);
}

/** Plazo inicial: 24 meses si el producto lo permite. */
export const defaultTerm = (product: CreditProduct, credit: CreditSettings) =>
  clamp(24, Math.max(credit.minTermMonths, 1), product.maxTermMonths);

/** Ajusta monto y plazo a los límites de un producto (al cambiar de producto). */
export function fitToProduct(
  product: CreditProduct,
  credit: CreditSettings,
  amount: number,
  term: number,
): { amount: number; term: number } {
  return {
    amount: clamp(amount, product.minAmount, product.maxAmount),
    term: clamp(Math.round(term), Math.max(credit.minTermMonths, 1), product.maxTermMonths),
  };
}

export function parseCreditParams(search: Search, credit: CreditSettings): CreditParams {
  const slug = search.get("producto");
  const product = credit.products.find((p) => p.slug === slug) ?? credit.products[0]!;
  const amount = num(search, "monto");
  const term = num(search, "plazo");
  const fitted = fitToProduct(
    product,
    credit,
    amount ?? defaultAmount(product),
    term ?? defaultTerm(product, credit),
  );
  return {
    product: product.slug,
    ...fitted,
    system: search.get("sistema") === "alemana" ? "alemana" : "francesa",
  };
}

/** Plazo máximo del deslizador: el del CMS o, si no lo publica, un año más que la última banda. */
export const investmentMaxDays = (investment: InvestmentSettings) =>
  investment.maxDays ?? (investment.daysFrom[investment.daysFrom.length - 1] ?? 0) + 365;

export function parseInvestmentParams(
  search: Search,
  investment: InvestmentSettings,
): InvestmentParams {
  const minCapital = investmentMinCapital(investment);
  const minDays = investmentMinDays(investment);
  const capital = num(search, "monto");
  const days = num(search, "dias");
  return {
    capital: capital !== undefined && capital >= minCapital ? capital : Math.ceil(minCapital * 10),
    days:
      days !== undefined
        ? clamp(Math.round(days), minDays, investmentMaxDays(investment))
        : (investment.daysFrom[3] ?? minDays),
  };
}

/** Query de la URL para el estado actual (sin `tab` en crédito: es la pestaña por defecto). */
export function simulatorQuery(
  tab: SimulatorTab,
  credit: CreditParams | undefined,
  investment: InvestmentParams | undefined,
): string {
  const params = new URLSearchParams();
  if (tab === "credito" && credit) {
    params.set("producto", credit.product);
    params.set("monto", String(credit.amount));
    params.set("plazo", String(credit.term));
    if (credit.system === "alemana") params.set("sistema", "alemana");
  } else if (tab === "inversion" && investment) {
    params.set("tab", "inversion");
    params.set("monto", String(investment.capital));
    params.set("dias", String(investment.days));
  }
  return params.toString();
}
