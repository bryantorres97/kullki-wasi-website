import { ArrowRight, Calculator } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { RateSeal } from "@/components/brand/rate-seal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatMonths, formatPercent, formatRate, formatUsd } from "@/lib/format";
import { resolveIcon } from "@/lib/icons";
import { simulatorHref, type CreditSummary } from "@/lib/products";
import type { Product } from "@/types/domain/product";
import type { Feature } from "@/types/domain/shared";

/** Cifras de la cabecera de créditos: sello «desde» + monto y plazo máximos. */
export function CreditHeaderFigures({ summary }: { summary: CreditSummary }) {
  return (
    <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
      <RateSeal
        size="md"
        prefix="Tasas desde"
        value={formatRate(summary.minRate)}
        suffix="%"
        label="Nominal anual"
      />
      <dl className="flex gap-8">
        <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
          <dt className="text-caption text-white/80">Montos hasta</dt>
          <dd className="font-display text-2xl font-bold tabular">
            {formatUsd(summary.maxAmount)}
          </dd>
        </div>
        <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
          <dt className="text-caption text-white/80">Plazos hasta</dt>
          <dd className="font-display text-2xl font-bold tabular">
            {formatMonths(summary.maxTermMonths)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** Tarjeta de un crédito con sus condiciones y las dos acciones (simular y detalle). */
export function CreditCard({ product }: { product: Product }) {
  const terms = product.creditTerms;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-surface-200 bg-white">
      <div className="relative aspect-[16/9] bg-surface-100">
        {product.cover ? (
          <Image
            src={product.cover.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 90vw"
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-glow">
            <Illustration name={illustrationFor(product.icon, "coins")} className="size-28" />
          </span>
        )}
        {terms ? (
          <span className="absolute bottom-0 left-0 flex items-baseline gap-1 rounded-tr-lg bg-brand-900 px-4 py-2 font-display text-white">
            <span className="text-2xl font-extrabold text-accent-500 tabular">
              {formatRate(terms.annualRate)}
            </span>
            <span className="font-bold text-accent-500">%</span>
            <span className="ml-1 text-xs text-white/80">nominal anual</span>
          </span>
        ) : product.figure ? (
          <span className="absolute bottom-0 left-0 flex items-baseline gap-2 rounded-tr-lg bg-brand-900 px-4 py-2 font-display text-white">
            <span className="text-2xl font-extrabold text-accent-500 tabular">
              {product.figure}
            </span>
            {product.figureLabel ? (
              <span className="text-xs text-white/80">{product.figureLabel}</span>
            ) : null}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-xl font-bold text-ink">{product.name}</h3>
          {(product.tagline ?? product.summary) ? (
            <p className="text-sm text-ink-muted">{product.tagline ?? product.summary}</p>
          ) : null}
        </div>
        {terms ? (
          <dl className="grid grid-cols-2 gap-4 border-t border-surface-200 pt-4 text-sm">
            <div>
              <dt className="text-ink-muted">Monto</dt>
              <dd className="font-semibold text-ink tabular">
                {formatUsd(terms.minAmount)} – {formatUsd(terms.maxAmount).replace("USD ", "")}
              </dd>
            </div>
            <div>
              <dt className="text-ink-muted">Plazo máximo</dt>
              <dd className="font-semibold text-ink tabular">
                {formatMonths(terms.maxTermMonths)}
              </dd>
            </div>
          </dl>
        ) : null}
        <div className="mt-auto flex flex-wrap gap-3 pt-2">
          {product.simulable ? (
            <Button asChild size="sm" icon={<Calculator aria-hidden className="size-4" />}>
              <Link href={simulatorHref({ producto: product.slug })}>
                Simular<span className="sr-only"> {product.name}</span>
              </Link>
            </Button>
          ) : null}
          <Button asChild size="sm" variant="outline">
            <Link href={product.href}>
              Ver detalle<span className="sr-only"> de {product.name}</span>
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}

/** Pasos para obtener el crédito (`processSteps` del CMS). Números en píldora amarilla. */
export function ProcessTimeline({
  steps,
  eyebrow = "Así de simple",
  title = "Pasos para obtener tu crédito",
}: {
  steps: Feature[];
  eyebrow?: string;
  title?: string;
}) {
  if (steps.length === 0) return null;
  return (
    <section aria-labelledby="pasos" className="bg-brand-50 section-y">
      <div className="shell flex flex-col gap-12">
        <SectionHeading id="pasos" eyebrow={eyebrow} title={title} />
        <ol className="grid gap-10 md:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-6">
          {steps.map((step, i) => {
            const Icon = step.icon ? resolveIcon(step.icon) : null;
            return (
              <li key={step.title} className="relative flex flex-col gap-3 lg:pt-14">
                <span
                  aria-hidden
                  className="hidden h-[2px] bg-brand-300 lg:absolute lg:top-5 lg:left-12 lg:block lg:w-[calc(100%-1.5rem)] lg:last:hidden"
                />
                <span className="flex items-center gap-3 lg:absolute lg:top-0 lg:left-0">
                  <span className="flex h-10 min-w-10 items-center justify-center rounded-pill bg-accent-500 px-3 font-display text-lg font-extrabold text-ink tabular shadow-seal">
                    {i + 1}
                  </span>
                  {Icon ? <Icon aria-hidden className="size-6 text-brand-700 lg:hidden" /> : null}
                </span>
                <h3 className="font-display text-lg font-bold text-ink">{step.title}</h3>
                {step.description ? (
                  <p className="text-sm text-ink-muted">{step.description}</p>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/**
 * Comparativa de créditos. Tabla en escritorio (con `caption` y `scope`); en móvil, una
 * tarjeta apilada por producto con los mismos datos.
 */
export function CompareTable({ products }: { products: Product[] }) {
  const rows = products.filter((p) => p.creditTerms);
  if (rows.length < 2) return null;
  const hasGuarantee = rows.some((p) => p.creditTerms!.guarantee);

  return (
    <section aria-labelledby="comparativa" className="section-y">
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          id="comparativa"
          eyebrow="Compara"
          title="Encuentra el crédito que se ajusta a ti"
        />
        <div className="hidden md:block">
          <Table caption="Comparativa de créditos: tasa, montos y plazo máximo">
            <TableHead>
              <TableRow>
                <TableHeader scope="col">Crédito</TableHeader>
                <TableHeader scope="col" numeric>
                  Tasa nominal anual
                </TableHeader>
                <TableHeader scope="col" numeric>
                  Monto mínimo
                </TableHeader>
                <TableHeader scope="col" numeric>
                  Monto máximo
                </TableHeader>
                <TableHeader scope="col" numeric>
                  Plazo máximo
                </TableHeader>
                {hasGuarantee ? <TableHeader scope="col">Garantía</TableHeader> : null}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((p) => {
                const t = p.creditTerms!;
                return (
                  <TableRow key={p.slug}>
                    <TableHeader scope="row" className="text-sm tracking-normal normal-case">
                      <Link
                        href={p.href}
                        className="text-ink underline-offset-4 hover:text-brand-700 hover:underline focus-visible:focus-ring"
                      >
                        {p.name}
                      </Link>
                    </TableHeader>
                    <TableCell numeric className="font-semibold text-brand-700">
                      {formatPercent(t.annualRate)}
                    </TableCell>
                    <TableCell numeric>{formatUsd(t.minAmount)}</TableCell>
                    <TableCell numeric>{formatUsd(t.maxAmount)}</TableCell>
                    <TableCell numeric>{formatMonths(t.maxTermMonths)}</TableCell>
                    {hasGuarantee ? <TableCell>{t.guarantee ?? "—"}</TableCell> : null}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <ul className="flex flex-col gap-4 md:hidden">
          {rows.map((p) => {
            const t = p.creditTerms!;
            return (
              <li key={p.slug} className="rounded-lg border border-surface-200 p-5">
                <Link
                  href={p.href}
                  className="group inline-flex items-center gap-1.5 font-display font-bold text-ink focus-visible:focus-ring"
                >
                  {p.name}
                  <ArrowRight aria-hidden className="size-4 text-brand-600" />
                </Link>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <Fact label="Tasa nominal anual" value={formatPercent(t.annualRate)} strong />
                  <Fact label="Plazo máximo" value={formatMonths(t.maxTermMonths)} />
                  <Fact label="Monto mínimo" value={formatUsd(t.minAmount)} />
                  <Fact label="Monto máximo" value={formatUsd(t.maxAmount)} />
                  {t.guarantee ? <Fact label="Garantía" value={t.guarantee} /> : null}
                </dl>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Fact({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div>
      <dt className="text-ink-muted">{label}</dt>
      <dd
        className={strong ? "font-bold text-brand-700 tabular" : "font-semibold text-ink tabular"}
      >
        {value}
      </dd>
    </div>
  );
}

/** Nota legal de vigencia y fuente de las tasas. */
export function RatesNote({ effectiveFrom, source }: { effectiveFrom?: string; source?: string }) {
  if (!effectiveFrom && !source) return null;
  return (
    <p className="shell text-caption text-ink-muted">
      Tasas nominales anuales referenciales
      {effectiveFrom ? `, vigentes desde el ${formatDate(effectiveFrom)}` : ""}
      {source ? `. ${source}` : ""}. La aprobación está sujeta a la evaluación crediticia.
    </p>
  );
}
