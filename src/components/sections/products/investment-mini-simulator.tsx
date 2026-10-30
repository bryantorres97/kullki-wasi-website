"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { simulateInvestment } from "@/lib/finance/investment";
import {
  investmentMinCapital,
  investmentMinDays,
  type InvestmentSettings,
} from "@/lib/finance/rates-config";
import { formatPercent, formatUsd } from "@/lib/format";
import { simulatorHref } from "@/lib/products";

const usdCents = (n: number) => formatUsd(n, true);

/**
 * Mini simulador de inversión: monto + días → interés neto. Usa la misma función que el
 * simulador completo (`lib/finance/investment.ts`), con la configuración validada del CMS.
 */
export function InvestmentMiniSimulator({ investment }: { investment: InvestmentSettings }) {
  const minCapital = investmentMinCapital(investment);
  const minDays = investmentMinDays(investment);
  // Valores iniciales: diez veces el mínimo (redondeado) y el plazo de la cuarta banda.
  const [capital, setCapital] = useState(String(Math.ceil(minCapital * 10)));
  const [days, setDays] = useState(String(investment.daysFrom[3] ?? minDays));

  const result = simulateInvestment({ capital: Number(capital), days: Number(days) }, investment);

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label="Calcula tu inversión"
      className="flex flex-col gap-6 rounded-xl bg-white p-6 text-ink shadow-card lg:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Monto a invertir" hint={`Desde ${formatUsd(minCapital)}`}>
          <Input
            type="number"
            inputMode="decimal"
            min={minCapital}
            step="any"
            prefix="USD"
            value={capital}
            onChange={(e) => setCapital(e.target.value)}
          />
        </Field>
        <Field label="Plazo" hint={`Desde ${minDays} días`}>
          <Input
            type="number"
            inputMode="numeric"
            min={minDays}
            step={1}
            suffix="días"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          />
        </Field>
      </div>

      <output aria-live="polite" className="flex flex-col gap-4 rounded-lg bg-brand-50 p-5">
        {result.ok ? (
          <>
            <span className="flex flex-col gap-1">
              <span className="text-caption text-ink-muted">Recibirías al vencimiento</span>
              <span className="font-display text-3xl font-extrabold text-brand-700 tabular">
                {usdCents(result.value.totalToReceive)}
              </span>
            </span>
            <dl className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <dt className="text-ink-muted">Tasa</dt>
                <dd className="font-semibold tabular">{formatPercent(result.value.annualRate)}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Interés</dt>
                <dd className="font-semibold tabular">{usdCents(result.value.interestEarned)}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Retención IRF</dt>
                <dd className="font-semibold tabular">{usdCents(result.value.irf)}</dd>
              </div>
            </dl>
          </>
        ) : (
          <span className="text-sm font-medium text-danger">{result.error}</span>
        )}
      </output>

      <Link
        href={simulatorHref({
          tab: "inversion",
          ...(result.ok ? { monto: result.value.capital, dias: Number(days) } : {}),
        })}
        className="group inline-flex h-12 items-center justify-center gap-2 rounded-pill bg-brand-600 px-6 font-display font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring"
      >
        Ver el detalle en el simulador
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </form>
  );
}
