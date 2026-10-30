import { ArrowRight, Percent } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CosedeBadge, SepsBadge } from "@/components/brand/badges";
import { PageHeader } from "@/components/layout/page-header";
import { SectionHeading } from "@/components/sections/section-heading";
import { CategoryGrid } from "@/components/sections/transparency/category-grid";
import { MarkdownProse } from "@/components/ui/prose";
import { formatDate } from "@/lib/format";
import {
  institutionalMetadata,
  loadDocumentCategories,
  loadTransparencyPage,
} from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { getSiteSettings } from "@/services/site.service";

const PATH = "/transparencia";

/** Accesos rápidos a categorías concretas, si el CMS las tiene. */
const QUICK = [
  { slug: "estados-financieros", label: "Estados financieros" },
  { slug: "calificacion-de-riesgo", label: "Calificación de riesgo" },
];

export const generateMetadata = (): Promise<Metadata> =>
  institutionalMetadata(loadTransparencyPage, PATH);

export default async function TransparencyPage() {
  const [page, categories, settings] = await Promise.all([
    loadTransparencyPage(),
    loadDocumentCategories(),
    withFallback(getSiteSettings, null, "site-settings"),
  ]);
  const header = { ...page.header, eyebrow: page.header.eyebrow ?? "Información pública" };
  const quick = QUICK.flatMap((q) => {
    const category = categories.find((c) => c.slug === q.slug);
    return category ? [{ label: q.label, href: category.href }] : [];
  });

  return (
    <>
      <PageHeader
        header={header}
        crumbs={[{ name: page.header.title, path: PATH }]}
        variant="plain"
      />

      <section aria-label="Accesos rápidos" className="shell -mt-2 pt-10">
        <ul className="grid gap-4 md:grid-cols-3">
          <li>
            <Link
              href="/transparencia/tasas-y-tarifas"
              className="group flex h-full items-center gap-4 rounded-lg bg-accent-500 p-5 font-display font-bold text-ink shadow-seal transition-transform hover:-translate-y-0.5 focus-visible:focus-ring"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/70">
                <Percent aria-hidden className="size-5 text-brand-700" />
              </span>
              <span className="flex-1 text-lg">Tasas y tarifas vigentes</span>
              <ArrowRight
                aria-hidden
                className="size-5 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </li>
          {quick.map((q) => (
            <li key={q.href}>
              <Link
                href={q.href}
                className="group flex h-full items-center justify-between gap-4 rounded-lg border border-brand-600 p-5 font-display font-semibold text-brand-700 hover:bg-brand-50 focus-visible:focus-ring"
              >
                {q.label}
                <ArrowRight
                  aria-hidden
                  className="size-5 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {page.indicators.length ? (
        <section aria-labelledby="indicadores" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="indicadores"
              eyebrow="Indicadores financieros"
              title="Cómo está la cooperativa"
              intro={
                page.indicatorsAsOf
                  ? `Datos con corte al ${formatDate(page.indicatorsAsOf)}.`
                  : undefined
              }
            />
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {page.indicators.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col gap-2 rounded-xl bg-brand-900 p-6 text-white"
                >
                  <dt className="text-sm text-white/80">{stat.label}</dt>
                  <dd className="font-display text-display-md font-extrabold text-accent-500 tabular">
                    {stat.value}
                  </dd>
                  {stat.source ? (
                    <dd className="text-caption text-white/70">Fuente: {stat.source}</dd>
                  ) : null}
                </div>
              ))}
            </dl>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="documentos" className="bg-surface-50 section-y">
        <div className="shell flex flex-col gap-10">
          <SectionHeading
            id="documentos"
            eyebrow="Documentos"
            title="Información pública por categoría"
            intro={page.intro ? <MarkdownProse source={page.intro} /> : undefined}
          />
          {categories.length ? (
            <CategoryGrid categories={categories} />
          ) : (
            <p className="text-ink-muted">Los documentos se publicarán en esta sección.</p>
          )}
        </div>
      </section>

      <section aria-labelledby="organismos" className="section-y">
        <div className="shell flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 id="organismos" className="font-display text-display-sm text-ink">
              Entidad regulada y con depósitos asegurados
            </h2>
            <p className="text-ink-muted">
              Kullki Wasi está supervisada por la Superintendencia de Economía Popular y Solidaria y
              sus depósitos están protegidos por el Seguro de Depósitos (COSEDE).
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <CosedeBadge coverage={settings?.cosedeCoverage} />
            <SepsBadge />
          </div>
        </div>
      </section>
    </>
  );
}
