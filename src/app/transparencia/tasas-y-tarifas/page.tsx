import { Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DocumentExplorer } from "@/components/sections/documents/document-explorer";
import { DocumentList } from "@/components/sections/institutional/document-list";
import { RateMatrix } from "@/components/sections/products/rate-matrix";
import { SectionHeading } from "@/components/sections/section-heading";
import { MarkdownProse } from "@/components/ui/prose";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { documentCount } from "@/lib/documents";
import { formatDate, formatMonths, formatPercent, formatUsd } from "@/lib/format";
import { loadRateSheets, loadTransparencyPage } from "@/lib/institutional-pages";
import { loadProducts } from "@/lib/product-pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { RATE_SHEET_LABELS } from "@/mappers/transparency.mapper";
import { getRatesConfig } from "@/services/rates.service";
import { getDocumentCategoryBySlug } from "@/services/transparency.service";
import type { RatesResult } from "@/types/domain/rates";
import type { RateSheetKind } from "@/types/domain/transparency";

const PATH = "/transparencia/tasas-y-tarifas";
const TITLE = "Tasas y tarifas";
const RATES_UNAVAILABLE: RatesResult = { available: false, reason: "CMS no disponible" };

export const metadata: Metadata = pageMetadata({
  title: `${TITLE} vigentes`,
  description:
    "Tasas activas y pasivas, tarifario y costos de servicios financieros vigentes de la Cooperativa Kullki Wasi.",
  path: PATH,
});

/**
 * Página fija (no una categoría): resume en pantalla las tasas del CMS y reúne los PDF
 * oficiales (`rate-sheet`) y los documentos de la categoría homónima, que `[categoria]` no
 * puede servir porque esta ruta estática le gana.
 */
export default async function RatesAndFeesPage() {
  const [rates, savings, sheets, category, page] = await Promise.all([
    withFallback(getRatesConfig, RATES_UNAVAILABLE, "tasas"),
    loadProducts("savings"),
    loadRateSheets(),
    withFallback(
      () => getDocumentCategoryBySlug("tasas-y-tarifas"),
      null,
      "categoría tasas-y-tarifas",
    ),
    loadTransparencyPage(),
  ]);
  const hasCategoryDocuments = category ? documentCount(category) > 0 : false;
  const savingsRates = savings.filter((p) => p.savingsTerms?.annualRate !== undefined);
  const sheetsByKind = (Object.keys(RATE_SHEET_LABELS) as RateSheetKind[])
    .map((kind) => ({
      kind,
      label: RATE_SHEET_LABELS[kind],
      sheets: sheets.filter((s) => s.kind === kind),
    }))
    .filter((g) => g.sheets.length);

  return (
    <>
      <PageHeader
        header={{
          eyebrow: "Transparencia",
          title: TITLE,
          intro: "Tasas de interés vigentes, tarifario y costos de los servicios financieros.",
          links: [],
        }}
        crumbs={[
          { name: "Transparencia", path: "/transparencia" },
          { name: TITLE, path: PATH },
        ]}
        variant="plain"
      />

      <div className="shell flex flex-col gap-16 py-12 lg:py-16">
        <p className="flex items-start gap-3 rounded-lg bg-accent-300/40 px-5 py-4 text-sm text-ink">
          <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-700" />
          <span>
            Las tasas publicadas son las vigentes a la fecha indicada. En cada operación prevalecen
            las condiciones de tu contrato.
            {rates.available ? (
              <>
                {" "}
                Vigentes desde el <strong>{formatDate(rates.config.effectiveFrom)}</strong> ·
                Fuente: {rates.config.source}.
              </>
            ) : null}
          </span>
        </p>

        {rates.available ? (
          <section aria-labelledby="tasas-activas" className="flex flex-col gap-6">
            <SectionHeading
              id="tasas-activas"
              eyebrow="Tasas activas"
              title="Créditos"
              intro="Tasa nominal anual por tipo de crédito, con sus montos y plazo máximo."
            />
            <Table caption="Tasas activas por tipo de crédito">
              <TableHead>
                <TableRow>
                  <TableHeader scope="col">Crédito</TableHeader>
                  <TableHeader scope="col" numeric>
                    Tasa nominal anual
                  </TableHeader>
                  <TableHeader scope="col" numeric>
                    Monto
                  </TableHeader>
                  <TableHeader scope="col" numeric>
                    Plazo máximo
                  </TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {rates.config.credit.products.map((p) => (
                  <TableRow key={p.slug}>
                    <TableHeader scope="row" className="text-sm tracking-normal normal-case">
                      {p.label}
                    </TableHeader>
                    <TableCell numeric className="font-semibold text-brand-700">
                      {formatPercent(p.annualRate)}
                    </TableCell>
                    <TableCell numeric>
                      {formatUsd(p.minAmount)} – {formatUsd(p.maxAmount)}
                    </TableCell>
                    <TableCell numeric>{formatMonths(p.maxTermMonths)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <p className="text-caption text-ink-muted">
              La cuota incluye el seguro de desgravamen.{" "}
              <Link
                href="/simuladores"
                className="font-semibold text-brand-700 underline underline-offset-4"
              >
                Calcula tu cuota en el simulador
              </Link>
              .
            </p>
          </section>
        ) : null}

        {savingsRates.length || rates.available ? (
          <section aria-labelledby="tasas-pasivas" className="flex flex-col gap-6">
            <SectionHeading id="tasas-pasivas" eyebrow="Tasas pasivas" title="Ahorro e inversión" />
            {savingsRates.length ? (
              <Table caption="Tasas de las cuentas de ahorro">
                <TableHead>
                  <TableRow>
                    <TableHeader scope="col">Cuenta de ahorro</TableHeader>
                    <TableHeader scope="col" numeric>
                      Tasa nominal anual
                    </TableHeader>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {savingsRates.map((p) => (
                    <TableRow key={p.slug}>
                      <TableHeader scope="row" className="text-sm tracking-normal normal-case">
                        <Link href={p.href} className="hover:text-brand-700 hover:underline">
                          {p.name}
                        </Link>
                      </TableHeader>
                      <TableCell numeric className="font-semibold text-brand-700">
                        {formatPercent(p.savingsTerms!.annualRate!)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : null}
            {rates.available ? (
              <RateMatrix
                bands={rates.config.investment}
                caption="Tasas nominales anuales de depósitos a plazo fijo por monto y plazo"
              />
            ) : null}
          </section>
        ) : null}

        {sheetsByKind.length || hasCategoryDocuments ? (
          <section aria-labelledby="documentos-oficiales" className="flex flex-col gap-6">
            <SectionHeading
              id="documentos-oficiales"
              eyebrow="Documentos oficiales"
              title="Tarifario y tablas de tasas"
            />
            {sheetsByKind.map((group) => (
              <div key={group.kind} className="flex flex-col gap-3">
                <h3 className="font-display text-lg font-bold text-ink">{group.label}</h3>
                <DocumentList
                  documents={group.sheets.map((s) => ({
                    title: s.note ? `${s.title} — ${s.note}` : s.title,
                    date: s.effectiveFrom,
                    href: s.href,
                    ext: s.ext,
                    external: false,
                  }))}
                />
              </div>
            ))}
            {category && hasCategoryDocuments ? <DocumentExplorer category={category} /> : null}
          </section>
        ) : null}

        {page.ratesNote ? <MarkdownProse source={page.ratesNote} className="text-sm" /> : null}
      </div>
    </>
  );
}
