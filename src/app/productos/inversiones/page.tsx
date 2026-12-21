import type { Metadata } from "next";
import { CosedeBadge, RegulatorLogo } from "@/components/brand/badges";
import { RateSeal } from "@/components/brand/rate-seal";
import { SectionSlant } from "@/components/brand/section-slant";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqSection } from "@/components/sections/faq-section";
import { CategoryIntro } from "@/components/sections/products/category-intro";
import { InvestmentMiniSimulator } from "@/components/sections/products/investment-mini-simulator";
import { ProductCard } from "@/components/sections/products/product-card";
import { RateByTermChart } from "@/components/sections/products/rate-by-term-chart";
import { RateMatrix } from "@/components/sections/products/rate-matrix";
import { SectionHeading } from "@/components/sections/section-heading";
import { PHONES } from "@/config/institution";
import { PHOTOS } from "@/config/photos";
import {
  investmentMinCapital,
  investmentMinDays,
  investmentRateRange,
} from "@/lib/finance/rates-config";
import { formatDate, formatRate, formatUsd } from "@/lib/format";
import { resolveIcon } from "@/lib/icons";
import { categoryMetadata, loadCategoryPage, loadProducts } from "@/lib/product-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { getRatesConfig } from "@/services/rates.service";
import { getSiteSettings } from "@/services/site.service";
import type { RatesResult } from "@/types/domain/rates";

const PATH = "/productos/inversiones";
const RATES_UNAVAILABLE: RatesResult = { available: false, reason: "CMS no disponible" };

export const generateMetadata = (): Promise<Metadata> => categoryMetadata("investments", PATH);

export default async function InvestmentsPage() {
  const [page, products, rates, settings] = await Promise.all([
    loadCategoryPage("investments"),
    loadProducts("investment"),
    withFallback(getRatesConfig, RATES_UNAVAILABLE, "tasas"),
    withFallback(getSiteSettings, null, "site-settings"),
  ]);
  const investment = rates.available ? rates.config.investment : undefined;

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[
          { name: "Productos", path: "/productos" },
          { name: page.header.title, path: PATH },
        ]}
        fallbackPoster={PHOTOS.educacionMercadoGranos}
        aside={
          investment ? (
            <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
              <RateSeal
                size="md"
                prefix="Hasta"
                value={formatRate(investmentRateRange(investment).max)}
                suffix="%"
                label="Tasa nominal anual"
              />
              <dl className="flex gap-8">
                <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
                  <dt className="text-caption text-white/80">Plazos</dt>
                  <dd className="font-display text-2xl font-bold tabular">
                    desde {investmentMinDays(investment)} días
                  </dd>
                </div>
                <div className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
                  <dt className="text-caption text-white/80">Monto mínimo</dt>
                  <dd className="font-display text-2xl font-bold tabular">
                    {formatUsd(investmentMinCapital(investment))}
                  </dd>
                </div>
              </dl>
            </div>
          ) : undefined
        }
      />

      <section aria-labelledby="tasas" className="section-y">
        <div className="shell flex flex-col gap-8">
          <SectionHeading
            id="tasas"
            eyebrow="Tasas vigentes"
            title="A mayor plazo, mayor rendimiento"
            intro={page.rateTableNote}
          />
          {investment && rates.available ? (
            <>
              <RateByTermChart bands={investment} />
              <RateMatrix
                bands={investment}
                caption="Tasas nominales anuales de depósitos a plazo fijo por monto y plazo"
              />
              <p className="text-caption text-ink-muted">
                Vigentes desde el {formatDate(rates.config.effectiveFrom)}
                {rates.config.source ? `. ${rates.config.source}` : ""}.
              </p>
            </>
          ) : (
            <p role="status" className="max-w-2xl rounded-lg bg-surface-50 p-6 text-ink-muted">
              Las tasas no están disponibles en este momento. Consúltalas en cualquier agencia o
              llámanos al{" "}
              <a href={`tel:${PHONES.mainE164}`} className="font-semibold text-brand-700 underline">
                {PHONES.main}
              </a>
              .
            </p>
          )}
        </div>
      </section>

      {investment ? (
        <SectionSlant tone="dark" pattern="glow" cut="both" aria-labelledby="calcula">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-20">
            <SectionHeading
              id="calcula"
              tone="dark"
              eyebrow="Calcula"
              title="¿Cuánto ganarías?"
              intro="Escribe el monto y el plazo. El cálculo usa las mismas tasas de la tabla."
            />
            <InvestmentMiniSimulator investment={investment} />
          </div>
        </SectionSlant>
      ) : null}

      {page.benefits.length ? (
        <section aria-labelledby="beneficios" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="beneficios"
              eyebrow="Beneficios"
              title="Por qué invertir con nosotros"
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {page.benefits.map((b) => {
                const Icon = resolveIcon(b.icon);
                return (
                  <li
                    key={b.title}
                    className="flex flex-col gap-3 rounded-lg border border-surface-200 p-6"
                  >
                    <Icon aria-hidden className="size-7 text-brand-600" strokeWidth={1.75} />
                    <h3 className="font-display text-lg font-bold text-ink">{b.title}</h3>
                    {b.description ? (
                      <p className="text-sm text-ink-muted">{b.description}</p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="garantia" className="bg-brand-50 section-y">
        <div className="shell grid gap-8 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center lg:gap-12">
          <span className="flex h-28 w-20 items-center justify-center rounded-lg bg-white p-3 shadow-card">
            <RegulatorLogo regulator="cosede" variant="vertical" />
          </span>
          <div className="flex flex-col gap-2">
            <h2 id="garantia" className="text-display-sm text-ink">
              Garantía estatal COSEDE
            </h2>
            <p className="max-w-2xl text-ink-muted">
              Tus depósitos a plazo están protegidos por el Seguro de Depósitos de la Corporación
              del Seguro de Depósitos, Fondo de Liquidez y Fondo de Seguros Privados.
            </p>
          </div>
          <CosedeBadge coverage={settings?.cosedeCoverage} />
        </div>
      </section>

      {products.length ? (
        <section aria-labelledby="planes" className="section-y">
          <div className="shell flex flex-col gap-8">
            <SectionHeading id="planes" eyebrow="Planes" title="Productos de inversión" />
            {products.length === 1 ? (
              <ProductCard product={products[0]!} layout="wide" />
            ) : (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {products.map((p) => (
                  <li key={p.slug}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      ) : null}

      <CategoryIntro intro={page.intro} />
      <FaqSection items={page.faq} />
      {page.ctaBand ? <CtaBand band={page.ctaBand} /> : null}
    </>
  );
}
