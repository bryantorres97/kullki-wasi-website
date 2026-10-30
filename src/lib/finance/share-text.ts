import { formatMonths, formatPercent, formatUsd } from "@/lib/format";
import type { AmortizationKind } from "./amortization";

/**
 * Textos para compartir una simulación (WhatsApp, Web Share). Siempre llevan la palabra
 * «referencial»: un mensaje reenviado pierde el contexto de la página y el aviso legal.
 */

export function creditShareText({
  productLabel,
  amount,
  term,
  system,
  firstPayment,
  lastPayment,
  url,
}: {
  productLabel: string;
  amount: number;
  term: number;
  system: AmortizationKind;
  firstPayment: number;
  lastPayment: number;
  url: string;
}): string {
  const payment =
    system === "francesa"
      ? `cuota fija de ${formatUsd(firstPayment, true)}`
      : `cuota inicial de ${formatUsd(firstPayment, true)} que baja hasta ${formatUsd(lastPayment, true)}`;
  return (
    `Simulé un ${productLabel} de ${formatUsd(amount)} a ${formatMonths(term)} en Kullki Wasi: ` +
    `${payment} (cálculo referencial). ${url}`
  );
}

export function investmentShareText({
  capital,
  days,
  rate,
  total,
  url,
}: {
  capital: number;
  days: number;
  rate: number;
  total: number;
  url: string;
}): string {
  return (
    `Simulé un depósito a plazo fijo de ${formatUsd(capital, true)} a ${days} días en Kullki Wasi: ` +
    `tasa ${formatPercent(rate)}, recibiría ${formatUsd(total, true)} (cálculo referencial). ${url}`
  );
}

export const shareTitle = (tab: "credito" | "inversion") =>
  tab === "credito"
    ? "Mi simulación de crédito — Kullki Wasi"
    : "Mi simulación de inversión — Kullki Wasi";
