"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { simulateCredit } from "@/lib/finance/amortization";
import type { CreditProduct, CreditSettings } from "@/lib/finance/rates-config";

const money = new Intl.NumberFormat("es-EC", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const cents = new Intl.NumberFormat("es-EC", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
});

export const months = (n: number) => `${n} ${n === 1 ? "mes" : "meses"}`;

/** Paso del deslizador de monto según la amplitud del rango (100, 500 o 1.000). */
export function amountStep(product: Pick<CreditProduct, "minAmount" | "maxAmount">): number {
  const span = product.maxAmount - product.minAmount;
  return span > 50_000 ? 1_000 : span > 10_000 ? 500 : 100;
}

/** Punto de partida razonable: un tercio del rango, redondeado al paso. */
export function initialAmount(product: Pick<CreditProduct, "minAmount" | "maxAmount">): number {
  const step = amountStep(product);
  const raw = product.minAmount + (product.maxAmount - product.minAmount) / 3;
  return Math.min(product.maxAmount, Math.max(product.minAmount, Math.round(raw / step) * step));
}

/** Enlace al simulador completo con los valores elegidos. */
export function simulatorHref(product: CreditProduct, amount: number, term: number): string {
  const params = new URLSearchParams({
    producto: product.slug,
    monto: String(amount),
    plazo: String(term),
  });
  return `/simuladores?${params}`;
}

/**
 * Cuota estimada en vivo con la misma matemática del simulador (`lib/finance`), sobre el
 * `CreditSettings` validado que llega del servidor. Sistema francés (cuota fija).
 */
export function MiniCreditSimulator({
  product,
  credit,
}: {
  product: CreditProduct;
  credit: CreditSettings;
}) {
  const amountId = useId();
  const termId = useId();
  const minTerm = Math.max(credit.minTermMonths, 1);
  const [amount, setAmount] = useState(() => initialAmount(product));
  const [term, setTerm] = useState(() => Math.min(product.maxTermMonths, Math.max(minTerm, 36)));

  const payment = useMemo(() => {
    const result = simulateCredit(
      { creditTypeId: product.id, amount, termMonths: term, amortizationId: "1" },
      credit,
    );
    return result.ok ? result.value.table[0]?.cuota : undefined;
  }, [product.id, amount, term, credit]);

  return (
    <div className="flex flex-col gap-7 rounded-lg bg-white p-6 text-ink shadow-card sm:p-8">
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <label id={amountId} className="font-display font-semibold">
            Monto
          </label>
          <output className="font-display text-xl font-bold text-brand-700 tabular">
            {money.format(amount)}
          </output>
        </div>
        <Slider
          aria-labelledby={amountId}
          min={product.minAmount}
          max={product.maxAmount}
          step={amountStep(product)}
          value={[amount]}
          onValueChange={([v]) => v !== undefined && setAmount(v)}
          valueText={money.format(amount)}
        />
        <div className="flex justify-between text-caption text-ink-muted tabular">
          <span>{money.format(product.minAmount)}</span>
          <span>{money.format(product.maxAmount)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <label id={termId} className="font-display font-semibold">
            Plazo
          </label>
          <output className="font-display text-xl font-bold text-brand-700 tabular">
            {months(term)}
          </output>
        </div>
        <Slider
          aria-labelledby={termId}
          min={minTerm}
          max={product.maxTermMonths}
          step={1}
          value={[term]}
          onValueChange={([v]) => v !== undefined && setTerm(v)}
          valueText={months(term)}
        />
        <div className="flex justify-between text-caption text-ink-muted tabular">
          <span>{months(minTerm)}</span>
          <span>{months(product.maxTermMonths)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1 rounded-md bg-brand-50 p-5" aria-live="polite">
        <span className="text-sm font-medium text-ink-muted">Cuota mensual estimada</span>
        <span className="font-display text-display-md font-extrabold text-brand-700 tabular">
          {payment !== undefined ? cents.format(payment) : "—"}
        </span>
        <span className="text-caption text-ink-muted">Incluye seguro de desgravamen.</span>
      </div>

      <Link
        href={simulatorHref(product, amount, term)}
        className="group inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-brand-600 px-6 font-display font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring"
      >
        Ver tabla completa
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
