import { formatUsd } from "@/lib/format";
import type { AmortizationRow } from "@/lib/finance/amortization";

/**
 * Gráficos SVG propios (sin librería). Tres tonos de la marca más un patrón de rayas en el
 * interés, para que la lectura no dependa solo del color.
 */

const SEGMENTS = [
  { key: "capital", label: "Capital", className: "fill-brand-700", swatch: "bg-brand-700" },
  { key: "interest", label: "Intereses", className: "fill-brand-300", swatch: "bg-brand-300" },
  {
    key: "insurance",
    label: "Seguro de desgravamen",
    className: "fill-accent-500",
    swatch: "bg-accent-500",
  },
] as const;

export function CompositionBar({
  capital,
  interest,
  insurance,
}: {
  capital: number;
  interest: number;
  insurance: number;
}) {
  const values = { capital, interest, insurance };
  const total = capital + interest + insurance || 1;
  const widths = SEGMENTS.map((s) => (values[s.key] / total) * 100);
  const offsets = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <figure className="flex flex-col gap-3">
      <svg
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Composición del total: capital ${formatUsd(capital, true)}, intereses ${formatUsd(interest, true)}, seguro ${formatUsd(insurance, true)}`}
        className="h-6 w-full overflow-hidden rounded-pill"
      >
        <defs>
          <pattern
            id="kw-stripes"
            width="2"
            height="2"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="1" height="2" className="fill-brand-700/25" />
          </pattern>
        </defs>
        {SEGMENTS.map((s, i) => {
          const x = offsets[i]!;
          const w = widths[i]!;
          return (
            <g key={s.key}>
              <rect x={x} y={0} width={w} height={8} className={s.className} />
              {s.key === "interest" ? (
                <rect x={x} y={0} width={w} height={8} fill="url(#kw-stripes)" />
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-caption text-ink-muted">
          {SEGMENTS.map((s) => (
            <li key={s.key} className="flex items-center gap-2">
              <span
                aria-hidden
                className={`size-3 rounded-full ${s.swatch} ${s.key === "interest" ? "bg-[repeating-linear-gradient(45deg,transparent_0_2px,var(--kw-green-700)_2px_3px)]" : ""}`}
              />
              {s.label} · {Math.round((values[s.key] / total) * 100)} %
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/** Saldo pendiente mes a mes: línea descendente con área suave. */
export function BalanceSparkline({ rows, amount }: { rows: AmortizationRow[]; amount: number }) {
  if (rows.length === 0) return null;
  const w = 300;
  const h = 80;
  const points = [
    [0, amount] as const,
    ...rows.map((r) => [r.month, Math.max(r.balance, 0)] as const),
  ];
  const max = rows.length;
  const path = points
    .map(
      ([m, b], i) =>
        `${i ? "L" : "M"}${((m / max) * w).toFixed(1)},${(h - (b / amount) * (h - 4)).toFixed(1)}`,
    )
    .join(" ");
  return (
    <figure className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={`Saldo pendiente: de ${formatUsd(amount)} a 0 en ${rows.length} cuotas`}
        className="h-20 w-full"
      >
        <path d={`${path} L${w},${h} L0,${h} Z`} className="fill-brand-50" />
        <path
          d={path}
          fill="none"
          className="stroke-brand-600"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="text-caption text-ink-muted">
        Saldo pendiente a lo largo del plazo
      </figcaption>
    </figure>
  );
}

/** Micro-gráfico de la forma de la cuota: plana (francesa) o descendente (alemana). */
export function SystemShape({ system }: { system: "francesa" | "alemana" }) {
  const bars = system === "francesa" ? [6, 6, 6, 6, 6, 6] : [9, 8, 7, 6, 5, 4];
  return (
    <svg aria-hidden viewBox="0 0 36 12" className="h-5 w-14 shrink-0">
      {bars.map((b, i) => (
        <rect key={i} x={i * 6} y={12 - b} width={4} height={b} rx={1} className="fill-brand-600" />
      ))}
    </svg>
  );
}
