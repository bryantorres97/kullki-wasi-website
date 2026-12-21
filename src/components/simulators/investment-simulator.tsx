"use client";

import { useMemo, type ReactNode } from "react";
import { RateSeal } from "@/components/brand/rate-seal";
import { RateMatrix } from "@/components/sections/products/rate-matrix";
import { Field } from "@/components/ui/field";
import { Pill } from "@/components/ui/pill";
import { Slider } from "@/components/ui/slider";
import { INVESTMENT_REQUEST } from "@/lib/contact";
import { bandIndex } from "@/lib/finance/band-index";
import { simulateInvestment, type InvestmentResult } from "@/lib/finance/investment";
import {
  investmentDayBandLabel,
  investmentMinCapital,
  investmentMinDays,
  type InvestmentSettings,
} from "@/lib/finance/rates-config";
import { investmentShareText, shareTitle } from "@/lib/finance/share-text";
import { formatLocalDate, formatNumber, formatPercent, formatRate, formatUsd } from "@/lib/format";
import { investmentMaxDays, simulatorQuery, type InvestmentParams } from "@/lib/simulator-params";
import { cn } from "@/lib/utils/cn";
import { MobileSummary, PRINT_SEAL } from "./credit-simulator";
import { IntegerInput, MoneyInput, StatTile, useOrigin, useToday } from "./primitives";
import { PrintHeader, ShareActions } from "./share-actions";

const cents = (n: number) => formatUsd(n, true);

/** Tope del deslizador de monto: el doble de la última banda, redondeado a 10.000. */
const sliderMaxCapital = (investment: InvestmentSettings) =>
  Math.ceil(((investment.capitalFrom[investment.capitalFrom.length - 1] ?? 0) * 2) / 10_000) *
  10_000;

/**
 * Simulador de depósito a plazo fijo. Mismo esquema que el de crédito: formulario pegajoso
 * a la izquierda, resultados a la derecha y la matriz de tasas con la celda aplicada.
 */
export function InvestmentSimulator({
  investment,
  params,
  onChange,
  help,
}: {
  investment: InvestmentSettings;
  params: InvestmentParams;
  onChange: (params: InvestmentParams) => void;
  help?: ReactNode;
}) {
  const minCapital = investmentMinCapital(investment);
  const minDays = investmentMinDays(investment);
  const maxDays = investmentMaxDays(investment);
  const maxCapital = sliderMaxCapital(investment);

  // Fuera de rango se calcula con el valor permitido más cercano; el error queda bajo el campo.
  const shown = useMemo(() => {
    const fitted = {
      capital: Math.max(params.capital, minCapital),
      days: Math.min(Math.max(Math.round(params.days), minDays), maxDays),
    };
    const result = simulateInvestment(fitted, investment);
    return result.ok ? { value: result.value, params: fitted } : null;
  }, [params, investment, minCapital, minDays, maxDays]);

  const capitalError = params.capital < minCapital ? `Desde ${formatUsd(minCapital)}.` : undefined;
  const daysError =
    params.days < minDays || params.days > maxDays || !Number.isInteger(params.days)
      ? `Entre ${minDays} y ${formatNumber(maxDays)} días.`
      : undefined;

  const ticks = investment.daysFrom.filter((d) => d <= maxDays);
  const labelled = new Set([
    minDays,
    investment.irf.exemptFromDays + 1,
    ticks[ticks.length - 1],
    maxDays,
  ]);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <form
        onSubmit={(e) => e.preventDefault()}
        aria-label="Datos de la inversión"
        className="flex flex-col gap-7 self-start rounded-xl border border-surface-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5 lg:p-8 print:hidden"
      >
        <Field
          label="Monto a invertir"
          error={capitalError}
          hint={capitalError ? undefined : `Desde ${formatUsd(minCapital)}`}
        >
          <MoneyInput
            value={params.capital}
            onValueChange={(capital) => onChange({ ...params, capital })}
          />
        </Field>
        <Slider
          thumbLabel="Monto a invertir"
          min={minCapital}
          max={maxCapital}
          step={100}
          value={[Math.min(Math.max(params.capital, minCapital), maxCapital)]}
          valueText={`${formatNumber(params.capital)} dólares`}
          onValueChange={([capital]) => onChange({ ...params, capital: capital! })}
          className="-mt-3"
        />

        <Field
          label="Plazo"
          error={daysError}
          hint={daysError ? undefined : `De ${minDays} a ${formatNumber(maxDays)} días`}
        >
          <IntegerInput
            suffix="días"
            value={params.days}
            onValueChange={(days) => onChange({ ...params, days })}
          />
        </Field>
        <div className="-mt-3 flex flex-col gap-1">
          <Slider
            thumbLabel="Plazo"
            min={minDays}
            max={maxDays}
            step={1}
            value={[Math.min(Math.max(params.days, minDays), maxDays)]}
            valueText={`${params.days} días`}
            onValueChange={([days]) => onChange({ ...params, days: days! })}
          />
          <div aria-hidden className="relative h-6 text-caption text-ink-muted">
            {[...new Set([...ticks, maxDays])].map((d) => (
              <span
                key={d}
                className="absolute top-0 flex -translate-x-1/2 flex-col items-center tabular"
                style={{ left: `${((d - minDays) / (maxDays - minDays)) * 100}%` }}
              >
                <span className="h-1.5 w-px bg-surface-400" />
                {labelled.has(d) ? d : null}
              </span>
            ))}
          </div>
        </div>

        {help ? <div className="border-t border-surface-200 pt-5 text-sm">{help}</div> : null}
      </form>

      <section
        id="resultados-inversion"
        aria-label="Resultado de la simulación"
        className="flex min-w-0 flex-col gap-8 lg:col-span-7"
      >
        {shown ? (
          <InvestmentResults
            investment={investment}
            params={shown.params}
            result={shown.value}
            onChange={onChange}
          />
        ) : null}
      </section>

      {shown ? (
        <MobileSummary
          payment={shown.value.totalToReceive}
          target="resultados-inversion"
          label="Recibirás al vencimiento"
        />
      ) : null}
    </div>
  );
}

function InvestmentResults({
  investment,
  params,
  result,
  onChange,
}: {
  investment: InvestmentSettings;
  params: InvestmentParams;
  result: InvestmentResult;
  onChange: (params: InvestmentParams) => void;
}) {
  const today = useToday();
  const exempt = params.days >= investment.irf.exemptFromDays;
  const maturity = today ? new Date(today.getTime() + params.days * 86_400_000) : null;
  const url = `${useOrigin()}/simuladores?${simulatorQuery("inversion", undefined, params)}`;

  const selected = {
    row: bandIndex(investment.capitalFrom, params.capital),
    col: bandIndex(investment.daysFrom, params.days),
  };

  const longer = investment.daysFrom.map((days, col) => {
    const r = simulateInvestment({ capital: params.capital, days }, investment);
    return { days, col, result: r.ok ? r.value : null };
  });

  return (
    <>
      <PrintHeader
        title="Simulación de depósito a plazo fijo"
        lines={[
          `Monto ${cents(params.capital)} · plazo ${params.days} días · tasa nominal anual ${formatPercent(result.annualRate)}`,
        ]}
      />

      <div className="relative isolate flex flex-col gap-6 overflow-hidden rounded-xl bg-brand-900 p-6 text-white sm:flex-row sm:items-end sm:justify-between lg:p-8 print:bg-white print:p-0 print:text-ink">
        <span aria-hidden className="absolute inset-0 -z-10 bg-glow-dark opacity-40 print:hidden" />
        <RateSeal
          className={PRINT_SEAL}
          size="md"
          prefix="Recibirás al vencimiento"
          value={formatRate(result.totalToReceive)}
          suffix="USD"
          label={maturity ? `Aprox. el ${formatLocalDate(maturity)}` : `En ${params.days} días`}
        />
        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4 sm:border-r-2 sm:border-l-0 sm:pr-4 sm:pl-0 sm:text-right">
            <span className="text-sm text-white/80 print:text-ink-muted">Tasa nominal anual</span>
            <span className="font-display text-xl font-bold tabular">
              {formatPercent(result.annualRate)}
            </span>
          </div>
          {exempt ? (
            <Pill tone="yellow" size="sm">
              Exento de IRF
            </Pill>
          ) : null}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        Recibirás {cents(result.totalToReceive)} al vencimiento
      </p>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4">
        <StatTile label="Capital" value={cents(result.capital)} />
        <StatTile label="Interés ganado" value={cents(result.interestEarned)} />
        <StatTile
          label="Retención IRF"
          value={cents(result.irf)}
          hint={
            exempt
              ? `Exento desde ${investment.irf.exemptFromDays} días`
              : `${formatPercent(investment.irf.rate * 100)} del interés`
          }
        />
        <StatTile label="Total a recibir" value={cents(result.totalToReceive)} tone="strong" />
      </dl>

      <ShareActions
        title={shareTitle("inversion")}
        text={investmentShareText({
          capital: params.capital,
          days: params.days,
          rate: result.annualRate,
          total: result.totalToReceive,
          url,
        })}
        request={{
          label: "Abrir mi inversión",
          href: `/contacto?${new URLSearchParams({ producto: INVESTMENT_REQUEST, monto: String(params.capital), dias: String(params.days) })}`,
        }}
      />

      <section aria-labelledby="mas-tiempo" className="flex flex-col gap-4">
        <h2 id="mas-tiempo" className="font-display text-display-sm text-ink">
          ¿Y si invirtieras más tiempo?
        </h2>
        <div className="overflow-x-auto rounded-md border border-surface-200">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">{`Rendimiento de ${cents(params.capital)} en cada plazo`}</caption>
            <thead className="bg-brand-50 text-brand-700">
              <tr>
                {["Plazo", "Tasa", "Interés neto", "Recibirás"].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-3 py-2.5 text-right font-display text-xs font-semibold tracking-wider whitespace-nowrap uppercase first:text-left"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {longer.map(({ days, col, result: r }) =>
                r ? (
                  <tr
                    key={days}
                    aria-current={col === selected.col ? "true" : undefined}
                    className={cn(
                      "border-b border-surface-200 last:border-b-0",
                      col === selected.col && "bg-accent-500/30 font-semibold",
                    )}
                  >
                    <th scope="row" className="px-3 py-2 text-left font-semibold whitespace-nowrap">
                      {investmentDayBandLabel(investment, col)}
                    </th>
                    <td className="px-3 py-2 text-right tabular">{formatPercent(r.annualRate)}</td>
                    <td className="px-3 py-2 text-right tabular">
                      {cents(r.interestEarned - r.irf)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap tabular">
                      <button
                        type="button"
                        onClick={() => onChange({ ...params, days })}
                        className="rounded-sm font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:focus-ring print:no-underline"
                        aria-label={`Simular ${days} días: recibirías ${cents(r.totalToReceive)}`}
                      >
                        {cents(r.totalToReceive)}
                      </button>
                    </td>
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
        <p className="text-caption text-ink-muted">Calculado con el plazo mínimo de cada banda.</p>
      </section>

      <section aria-labelledby="matriz-tasas" className="flex flex-col gap-4 print:hidden">
        <h2 id="matriz-tasas" className="font-display text-display-sm text-ink">
          Tasas por monto y plazo
        </h2>
        <RateMatrix
          bands={investment}
          caption="Tasas nominales anuales de depósitos a plazo fijo por monto y plazo"
          selected={selected.row >= 0 && selected.col >= 0 ? selected : undefined}
          onSelect={({ row, col }) => {
            const from = investment.capitalFrom[row]!;
            const next = investment.capitalFrom[row + 1];
            const capital =
              params.capital >= from && (next === undefined || params.capital < next)
                ? params.capital
                : Math.ceil(from);
            onChange({ capital, days: investment.daysFrom[col]! });
          }}
        />
      </section>
    </>
  );
}
