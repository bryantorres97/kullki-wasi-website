"use client";

import { ArrowRight, type LucideIcon, Home, PiggyBank, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { BUDGET_SHARES, budgetPlan, EMERGENCY_MONTHS } from "@/lib/education";
import { formatUsd } from "@/lib/format";

const percent = (share: number) => `${Math.round(share * 100)} %`;
const usdCents = (n: number) => formatUsd(n, true);

/** Planificador 50/30/20: orienta sobre el reparto del ingreso, sin guardar ni enviar nada. */
export function BudgetPlanner() {
  const [income, setIncome] = useState("600");
  const plan = budgetPlan(Number(income));

  return (
    <form
      onSubmit={(e) => e.preventDefault()}
      aria-label="Planifica tu presupuesto"
      className="flex flex-col gap-6 rounded-xl border border-surface-200 bg-white p-6 shadow-card lg:p-8"
    >
      <Field label="Tu ingreso mensual" hint="Solo se usa aquí, en tu navegador.">
        <Input
          type="number"
          inputMode="decimal"
          min={1}
          step="any"
          prefix="USD"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
        />
      </Field>

      <output aria-live="polite" className="flex flex-col gap-5">
        {plan ? (
          <>
            <ul className="flex flex-col gap-3">
              <Share
                icon={Home}
                label="Necesidades"
                detail="Vivienda, alimentación, servicios y transporte"
                share={BUDGET_SHARES.needs}
                amount={plan.needs}
              />
              <Share
                icon={ShoppingBag}
                label="Gustos"
                detail="Salidas, compras y entretenimiento"
                share={BUDGET_SHARES.wants}
                amount={plan.wants}
              />
              <Share
                icon={PiggyBank}
                label="Ahorro y deudas"
                detail="Tus metas, tu fondo de emergencia y tus cuotas"
                share={BUDGET_SHARES.savings}
                amount={plan.savings}
                highlight
              />
            </ul>
            <p className="rounded-lg bg-brand-50 p-4 text-sm text-ink">
              <span className="font-semibold">Tu fondo de emergencia:</span> entre{" "}
              <span className="font-semibold tabular">{usdCents(plan.emergencyFundMin)}</span> y{" "}
              <span className="font-semibold tabular">{usdCents(plan.emergencyFundMax)}</span>, es
              decir, de {EMERGENCY_MONTHS.min} a {EMERGENCY_MONTHS.max} meses de necesidades.
              Apartando todo tu ahorro, reunirías el mínimo en {plan.monthsToEmergencyFund} meses.
            </p>
          </>
        ) : (
          <p className="rounded-lg bg-surface-50 p-4 text-sm text-ink-muted">
            Escribe un ingreso mayor a cero para ver tu plan.
          </p>
        )}
      </output>

      <p className="text-caption text-ink-muted">
        Es una guía general: ajústala a tu realidad. No constituye una asesoría financiera.
      </p>
      <Link
        href="/productos/ahorros"
        className="group inline-flex items-center gap-2 self-start rounded-sm font-display font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:focus-ring"
      >
        Elige dónde ahorrar
        <ArrowRight
          aria-hidden
          className="size-4 transition-transform group-hover:translate-x-0.5"
        />
      </Link>
    </form>
  );
}

function Share({
  icon: Icon,
  label,
  detail,
  share,
  amount,
  highlight = false,
}: {
  icon: LucideIcon;
  label: string;
  detail: string;
  share: number;
  amount: number;
  highlight?: boolean;
}) {
  return (
    <li className="flex items-center gap-4 border-b border-surface-200 pb-3 last:border-b-0 last:pb-0">
      <Icon aria-hidden className="size-6 shrink-0 text-brand-600" strokeWidth={1.75} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display font-bold text-ink">
          {label} <span className="font-medium text-ink-muted tabular">· {percent(share)}</span>
        </span>
        <span className="text-sm text-ink-muted">{detail}</span>
      </span>
      <span
        className={
          highlight
            ? "font-display text-xl font-extrabold text-brand-700 tabular"
            : "font-display text-xl font-bold text-ink tabular"
        }
      >
        {usdCents(amount)}
      </span>
    </li>
  );
}
