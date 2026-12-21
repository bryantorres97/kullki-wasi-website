import {
  investmentDayBandLabel,
  investmentRateRangeForDayBand,
  type InvestmentBands,
} from "@/lib/finance/rates-config";
import { formatRate } from "@/lib/format";

/**
 * «A mayor plazo, mayor rendimiento» en barras: la tasa más alta de cada plazo, desde cero
 * (una barra que no parte de cero exagera la diferencia). Una sola serie en `brand-600`, sin
 * leyenda; el valor va sobre cada barra y, al pasar el puntero, el rango según el monto. La
 * tabla de tasas que sigue es la vista accesible completa.
 */
export function RateByTermChart({ bands }: { bands: InvestmentBands }) {
  const columns = bands.daysFrom.map((_, i) => ({
    label: investmentDayBandLabel(bands, i),
    range: investmentRateRangeForDayBand(bands, i),
  }));
  const top = Math.max(...columns.map((c) => c.range.max));
  if (!Number.isFinite(top) || top <= 0) return null;

  return (
    <figure className="flex flex-col gap-4 rounded-lg border border-surface-200 bg-white p-5 sm:p-8">
      <figcaption className="font-display text-lg font-bold text-ink">
        Tasa máxima por plazo
        <span className="font-body block text-sm font-normal text-ink-muted">
          Nominal anual, en el monto más alto de cada plazo.
        </span>
      </figcaption>
      <ol className="grid h-64 grid-flow-col items-end gap-1.5 border-b border-surface-300 sm:gap-3">
        {columns.map((c) => (
          <li key={c.label} className="group relative flex h-full flex-col justify-end">
            <span className="mb-1 text-center font-display text-xs font-bold text-ink tabular sm:text-sm">
              {formatRate(c.range.max)}&nbsp;%
            </span>
            <span
              aria-hidden
              style={{ height: `${(c.range.max / top) * 80}%` }}
              className="bar-grow mx-auto w-full max-w-14 rounded-t-[4px] bg-brand-600 transition-colors group-hover:bg-brand-700"
            />
            <span className="sr-only">
              {c.label}: de {formatRate(c.range.min)} % a {formatRate(c.range.max)} % según el monto
            </span>
            {c.range.min !== c.range.max ? (
              <span
                aria-hidden
                className="pointer-events-none absolute top-0 left-1/2 z-10 w-max -translate-x-1/2 rounded-md bg-ink px-3 py-2 text-xs text-white opacity-0 shadow-card transition-opacity group-hover:opacity-100"
              >
                {c.label}
                <br />
                de {formatRate(c.range.min)} % a {formatRate(c.range.max)} %
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <ol
        aria-hidden
        className="grid grid-flow-col gap-1.5 text-center text-[0.6875rem] text-ink-muted sm:gap-3 sm:text-xs"
      >
        {columns.map((c) => (
          <li key={c.label} className="text-balance">
            {c.label}
          </li>
        ))}
      </ol>
    </figure>
  );
}
