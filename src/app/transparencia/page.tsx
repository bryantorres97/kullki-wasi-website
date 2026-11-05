import { ArrowRight, Percent } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { CosedeBadge, SepsBadge } from "@/components/brand/badges";
import { PageHeader } from "@/components/layout/page-header";
import { DocumentLibrary } from "@/components/sections/documents/document-library";
import { DocumentLink } from "@/components/sections/documents/document-link";
import { SectionHeading } from "@/components/sections/section-heading";
import { MarkdownProse } from "@/components/ui/prose";
import { RESERVED_TRANSPARENCY_SLUGS } from "@/config/routes";
import {
  directDocument,
  documentCount,
  documentMeta,
  entryHref,
  entryLabel,
  latestDocuments,
} from "@/lib/documents";
import { formatDate } from "@/lib/format";
import {
  institutionalMetadata,
  loadDocumentCategories,
  loadTransparencyPage,
} from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { getSiteSettings } from "@/services/site.service";

const PATH = "/transparencia";
const LATEST = 4;
const QUICK_LINK =
  "group flex h-full items-center justify-between gap-4 rounded-lg border border-brand-600 p-5 font-display font-semibold text-brand-700 hover:bg-brand-50 focus-visible:focus-ring";

export const generateMetadata = (): Promise<Metadata> =>
  institutionalMetadata(loadTransparencyPage, PATH);

export default async function TransparencyPage() {
  const [page, allCategories, settings] = await Promise.all([
    loadTransparencyPage(),
    loadDocumentCategories("transparencia"),
    withFallback(getSiteSettings, null, "site-settings"),
  ]);
  const header = { ...page.header, eyebrow: page.header.eyebrow ?? "Información pública" };
  // Tasas y tarifas tiene página fija y su propio acceso: no se repite como tarjeta.
  const categories = allCategories.filter((c) => !RESERVED_TRANSPARENCY_SLUGS.has(c.slug));
  const featured = categories.filter((c) => c.featured && documentCount(c) > 0);
  const latest = latestDocuments(categories, LATEST);

  return (
    <>
      <PageHeader
        header={header}
        crumbs={[{ name: page.header.title, path: PATH }]}
        variant="plain"
      />

      <section aria-label="Accesos rápidos" className="shell py-10">
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
          {featured.map((c) => {
            const direct = directDocument(c);
            const body = (
              <>
                {c.title}
                <ArrowRight
                  aria-hidden
                  className="size-5 shrink-0 transition-transform group-hover:translate-x-1"
                />
              </>
            );
            return (
              <li key={c.id}>
                {direct ? (
                  <DocumentLink document={direct} className={QUICK_LINK}>
                    {body}
                  </DocumentLink>
                ) : (
                  <Link href={c.href} className={QUICK_LINK}>
                    {body}
                  </Link>
                )}
              </li>
            );
          })}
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
            <DocumentLibrary categories={categories} searchLabel="Buscar en Transparencia" />
          ) : (
            <p className="text-ink-muted">Los documentos se publicarán en esta sección.</p>
          )}
        </div>
      </section>

      {latest.length ? (
        <section aria-labelledby="ultimas-publicaciones" className="section-y pb-0">
          <div className="shell flex flex-col gap-8">
            <SectionHeading
              id="ultimas-publicaciones"
              eyebrow="Novedades"
              title="Últimas publicaciones"
            />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {latest.map(({ category, entry }) => (
                <li key={`${category.id}-${entry.key}`}>
                  <Link
                    href={entryHref(category, entry)}
                    className="group flex h-full flex-col gap-2 rounded-lg border border-surface-200 p-5 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:focus-ring"
                  >
                    <span className="text-caption font-semibold text-brand-700">
                      {category.title}
                    </span>
                    <span className="font-display font-bold text-ink group-hover:text-brand-700">
                      {entryLabel(category, entry)}
                    </span>
                    <span className="mt-auto text-caption text-ink-muted">
                      {documentMeta(entry.document)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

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
