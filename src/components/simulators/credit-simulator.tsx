"use client";

import { useDeferredValue, useEffect, useMemo, useState, type ReactNode } from "react";
import { RateSeal } from "@/components/brand/rate-seal";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/choice";
import {
  simulateCredit,
  type AmortizationKind,
  type AmortizationResult,
} from "@/lib/finance/amortization";
import type { CreditSettings } from "@/lib/finance/rates-config";
import { creditShareText, shareTitle } from "@/lib/finance/share-text";
import { formatMonths, formatNumber, formatPercent, formatRate, formatUsd } from "@/lib/format";
import {
  amountStep,
  fitToProduct,
  simulatorQuery,
  type CreditParams,
} from "@/lib/simulator-params";
import { cn } from "@/lib/utils/cn";
import { AmortizationTable } from "./amortization-table";
import { BalanceSparkline, CompositionBar, SystemShape } from "./charts";
import { IntegerInput, MoneyInput, StatTile, useOrigin } from "./primitives";
import { PrintHeader, ShareActions } from "./share-actions";

const SYSTEMS: { value: AmortizationKind; id: string; label: string; hint: string }[] = [
  {
    value: "francesa",
    id: "1",
    label: "Cuota fija",
    hint: "Pagas lo mismo cada mes (sistema francés).",
  },
  {
    value: "alemana",
    id: "2",
    label: "Cuota decreciente",
    hint: "Empiezas pagando más y la cuota baja cada mes (sistema alemán).",
  },
];

const TERM_MARKS = [12, 24, 36, 48, 60];
const cents = (n: number) => formatUsd(n, true);

/** Al imprimir, el sello pasa a verde sobre blanco (el amarillo con etiqueta blanca no se lee). */
export const PRINT_SEAL =
  "print:[--seal-color:var(--kw-green-700)] print:[--seal-label:var(--kw-ink)] print:[--seal-shadow:transparent]";

function run(credit: CreditSettings, params: CreditParams, system: AmortizationKind) {
  return simulateCredit(
    {
      creditTypeId: credit.products.find((p) => p.slug === params.product)?.id ?? params.product,
      amount: params.amount,
      termMonths: params.term,
      amortizationId: SYSTEMS.find((s) => s.value === system)!.id,
    },
    credit,
  );
}

/**
 * Simulador de crédito: formulario (izquierda, pegajoso) y resultados (derecha). Controlado
 * por `params`, que el contenedor refleja en la URL. Con un valor fuera de rango se muestra
 * el error bajo el campo y los resultados usan el valor permitido más cercano.
 */
export function CreditSimulator({
  credit,
  params,
  onChange,
  help,
}: {
  credit: CreditSettings;
  params: CreditParams;
  onChange: (params: CreditParams) => void;
  help?: ReactNode;
}) {
  const product = credit.products.find((p) => p.slug === params.product) ?? credit.products[0]!;
  const minTerm = Math.max(credit.minTermMonths, 1);
  const [compare, setCompare] = useState(false);

  const shown = useMemo(() => {
    const fitted = { ...params, ...fitToProduct(product, credit, params.amount, params.term) };
    const result = run(credit, fitted, fitted.system);
    return result.ok ? { value: result.value, params: fitted } : null;
  }, [credit, params, product]);
  // La tabla (hasta 60 filas × 2 vistas) se pinta con prioridad baja: la cuota responde al
  // deslizador sin esperar a la tabla.
  const deferred = useDeferredValue(shown);

  const amountError =
    params.amount < product.minAmount || params.amount > product.maxAmount
      ? `Entre ${formatUsd(product.minAmount)} y ${formatUsd(product.maxAmount)}.`
      : undefined;
  const termError =
    params.term < minTerm || params.term > product.maxTermMonths || !Number.isInteger(params.term)
      ? `Entre ${minTerm} y ${product.maxTermMonths} meses.`
      : undefined;

  const other = useMemo(() => {
    if (!compare || !shown) return null;
    const alt = run(
      credit,
      shown.params,
      shown.params.system === "francesa" ? "alemana" : "francesa",
    );
    return alt.ok ? alt.value : null;
  }, [compare, credit, shown]);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label="Datos del crédito"
        className="flex flex-col gap-7 self-start rounded-xl border border-surface-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5 lg:p-8 print:hidden"
      >
        <Field label="Tipo de crédito">
          <Select
            value={product.slug}
            onValueChange={(slug) => {
              const next = credit.products.find((p) => p.slug === slug)!;
              onChange({
                ...params,
                product: slug,
                ...fitToProduct(next, credit, params.amount, params.term),
              });
            }}
            options={credit.products.map((p) => ({
              value: p.slug,
              label: `${p.label} · ${formatPercent(p.annualRate)}`,
            }))}
          />
        </Field>

        <Field
          label="Monto"
          error={amountError}
          hint={
            amountError
              ? undefined
              : `De ${formatUsd(product.minAmount)} a ${formatUsd(product.maxAmount)}`
          }
        >
          <MoneyInput
            value={params.amount}
            onValueChange={(amount) => onChange({ ...params, amount })}
          />
        </Field>
        <Slider
          thumbLabel="Monto"
          min={product.minAmount}
          max={product.maxAmount}
          step={amountStep(product)}
          value={[Math.min(Math.max(params.amount, product.minAmount), product.maxAmount)]}
          valueText={`${formatNumber(params.amount)} dólares`}
          onValueChange={([amount]) => onChange({ ...params, amount: amount! })}
          className="-mt-3"
        />

        <Field
          label="Plazo"
          error={termError}
          hint={termError ? undefined : `De ${minTerm} a ${product.maxTermMonths} meses`}
        >
          <IntegerInput
            suffix="meses"
            value={params.term}
            onValueChange={(term) => onChange({ ...params, term })}
          />
        </Field>
        <div className="-mt-3 flex flex-col gap-2">
          <Slider
            thumbLabel="Plazo"
            min={minTerm}
            max={product.maxTermMonths}
            step={1}
            value={[Math.min(Math.max(params.term, minTerm), product.maxTermMonths)]}
            valueText={formatMonths(params.term)}
            onValueChange={([term]) => onChange({ ...params, term: term! })}
          />
          <div aria-hidden className="relative h-4 text-caption text-ink-muted">
            {TERM_MARKS.filter((m) => m > minTerm && m <= product.maxTermMonths).map((m) => (
              <span
                key={m}
                className="absolute -translate-x-1/2 tabular"
                style={{ left: `${((m - minTerm) / (product.maxTermMonths - minTerm)) * 100}%` }}
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-3 font-display font-semibold text-ink">Tipo de cuota</legend>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {SYSTEMS.map((s) => (
              <label
                key={s.value}
                className={cn(
                  "flex cursor-pointer flex-col gap-2 rounded-lg border-2 p-4 transition-colors has-[:focus-visible]:focus-ring",
                  params.system === s.value
                    ? "border-brand-600 bg-brand-50"
                    : "border-surface-200 hover:border-brand-300",
                )}
              >
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 font-display font-semibold text-ink">
                    <input
                      type="radio"
                      name="sistema"
                      value={s.value}
                      checked={params.system === s.value}
                      onChange={() => onChange({ ...params, system: s.value })}
                      className="size-4 accent-brand-600"
                    />
                    {s.label}
                  </span>
                  <SystemShape system={s.value} />
                </span>
                <span className="text-caption text-ink-muted">{s.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {help ? <div className="border-t border-surface-200 pt-5 text-sm">{help}</div> : null}
      </form>

      <section
        id="resultados-credito"
        aria-label="Resultado de la simulación"
        className="flex min-w-0 flex-col gap-8 lg:col-span-7"
      >
        {shown ? (
          <CreditResults
            credit={credit}
            productLabel={product.label}
            params={shown.params}
            result={shown.value}
            tableResult={deferred?.value ?? shown.value}
            compare={compare}
            onCompare={setCompare}
            other={other}
          />
        ) : null}
      </section>

      {shown ? (
        <MobileSummary payment={shown.value.table[0]?.cuota ?? 0} target="resultados-credito" />
      ) : null}
    </div>
  );
}

function CreditResults({
  credit,
  productLabel,
  params,
  result,
  tableResult,
  compare,
  onCompare,
  other,
}: {
  credit: CreditSettings;
  productLabel: string;
  params: CreditParams;
  result: AmortizationResult;
  tableResult: AmortizationResult;
  compare: boolean;
  onCompare: (v: boolean) => void;
  other: AmortizationResult | null;
}) {
  const first = result.table[0]?.cuota ?? 0;
  const last = result.table[result.table.length - 1]?.cuota ?? 0;
  const fixed = params.system === "francesa";
  const { totals } = result;
  const url = `${useOrigin()}/simuladores?${simulatorQuery("credito", params, undefined)}`;

  const caption = `Tabla de amortización: ${productLabel}, ${formatUsd(params.amount)} a ${formatMonths(params.term)}, ${fixed ? "cuota fija" : "cuota decreciente"}`;

  return (
    <>
      <PrintHeader
        title="Simulación de crédito"
        lines={[
          `${productLabel} · tasa nominal anual ${formatPercent(result.rate)}`,
          `Monto ${formatUsd(params.amount)} · plazo ${formatMonths(params.term)} · ${fixed ? "cuota fija (sistema francés)" : "cuota decreciente (sistema alemán)"}`,
        ]}
      />

      <div className="relative isolate flex flex-col gap-6 overflow-hidden rounded-xl bg-brand-900 p-6 text-white sm:flex-row sm:items-end sm:justify-between lg:p-8 print:bg-white print:p-0 print:text-ink">
        <span
          aria-hidden
          className="absolute inset-0 -z-10 pattern-chumbi-dark opacity-40 print:hidden"
        />
        <RateSeal
          className={PRINT_SEAL}
          size="md"
          prefix={fixed ? "Tu cuota mensual" : "Tu primera cuota"}
          value={formatRate(first)}
          suffix="USD"
          label="Incluye seguro de desgravamen"
        />
        <dl className="flex gap-6 text-sm">
          {fixed ? null : (
            <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
              <dt className="text-white/80 print:text-ink-muted">Última cuota</dt>
              <dd className="font-display text-xl font-bold tabular">{cents(last)}</dd>
            </div>
          )}
          <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
            <dt className="text-white/80 print:text-ink-muted">Tasa nominal anual</dt>
            <dd className="font-display text-xl font-bold tabular">{formatPercent(result.rate)}</dd>
          </div>
        </dl>
      </div>
      <p aria-live="polite" className="sr-only">
        {fixed ? "Cuota mensual" : "Primera cuota"}: {cents(first)}
      </p>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4">
        <StatTile label="Capital" value={cents(totals.totalCapital)} />
        <StatTile label="Intereses" value={cents(totals.totalInterest)} />
        <StatTile label="Seguro de desgravamen" value={cents(totals.totalSeguro)} />
        <StatTile label="Total a pagar" value={cents(totals.totalCuota)} tone="strong" />
      </dl>

      <div className="grid gap-6 rounded-xl border border-surface-200 p-6 md:grid-cols-2 print:hidden">
        <CompositionBar
          capital={totals.totalCapital}
          interest={totals.totalInterest}
          insurance={totals.totalSeguro}
        />
        <BalanceSparkline rows={result.table} amount={params.amount} />
      </div>

      <div className="flex flex-col gap-4 rounded-xl bg-surface-50 p-6 print:hidden">
        <Switch
          checked={compare}
          onCheckedChange={onCompare}
          label="Comparar cuota fija y cuota decreciente"
        />
        {compare && other ? (
          <Comparison current={result} other={other} system={params.system} />
        ) : null}
      </div>

      <ShareActions
        title={shareTitle("credito")}
        text={creditShareText({
          productLabel,
          amount: params.amount,
          term: params.term,
          system: params.system,
          firstPayment: first,
          lastPayment: last,
          url,
        })}
        request={{
          label: "Solicitar este crédito",
          href: `/contacto?${new URLSearchParams({ producto: params.product, monto: String(params.amount), plazo: String(params.term) })}`,
        }}
      />

      <section aria-labelledby="tabla-amortizacion" className="flex flex-col gap-4">
        <h2 id="tabla-amortizacion" className="font-display text-display-sm text-ink print:hidden">
          Tabla de amortización
        </h2>
        <AmortizationTable rows={tableResult.table} caption={caption} />
      </section>

      <p className="hidden text-[8pt] text-ink-muted print:block">
        Seguro de desgravamen calculado al{" "}
        {(credit.insuranceAnnualRate * 100).toLocaleString("es-EC", { maximumFractionDigits: 3 })} %
        anual sobre el monto.
      </p>
    </>
  );
}

function Comparison({
  current,
  other,
  system,
}: {
  current: AmortizationResult;
  other: AmortizationResult;
  system: AmortizationKind;
}) {
  const [fixed, decreasing] = system === "francesa" ? [current, other] : [other, current];
  const diff = fixed.totals.totalInterest - decreasing.totals.totalInterest;
  const col = (label: string, r: AmortizationResult) => (
    <div className="flex flex-col gap-2 rounded-lg bg-white p-4">
      <p className="font-display font-semibold text-ink">{label}</p>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt className="text-ink-muted">Primera cuota</dt>
        <dd className="text-right font-semibold tabular">{cents(r.table[0]?.cuota ?? 0)}</dd>
        <dt className="text-ink-muted">Intereses</dt>
        <dd className="text-right font-semibold tabular">{cents(r.totals.totalInterest)}</dd>
        <dt className="text-ink-muted">Total a pagar</dt>
        <dd className="text-right font-semibold tabular">{cents(r.totals.totalCuota)}</dd>
      </dl>
    </div>
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {col("Cuota fija", fixed)}
        {col("Cuota decreciente", decreasing)}
      </div>
      <p className="text-sm text-ink">
        Con cuota decreciente pagas{" "}
        <span className="rounded-pill bg-accent-500 px-2.5 py-0.5 font-display font-bold tabular">
          {cents(Math.abs(diff))}
        </span>{" "}
        {diff >= 0 ? "menos" : "más"} de intereses, a cambio de cuotas más altas al inicio.
      </p>
    </div>
  );
}

/**
 * Móvil: barra inferior con la cuota mientras el formulario ocupa la pantalla; desaparece
 * cuando los resultados están a la vista.
 */
export function MobileSummary({
  payment,
  target,
  label = "Cuota estimada",
}: {
  payment: number;
  target: string;
  label?: string;
}) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry!.isIntersecting), {
      rootMargin: "0px 0px -40% 0px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <a
      href={`#${target}`}
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        "fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-4 rounded-lg bg-brand-900 px-5 py-3 text-white shadow-card transition-[opacity,transform] duration-300 lg:hidden print:hidden",
        hidden && "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <span className="flex flex-col">
        <span className="text-caption text-white/80">{label}</span>
        <span className="font-display text-xl font-bold text-accent-500 tabular">
          {cents(payment)}
        </span>
      </span>
      <span className="font-display text-sm font-semibold">Ver detalle ↓</span>
    </a>
  );
}
