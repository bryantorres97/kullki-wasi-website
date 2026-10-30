import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqSection } from "@/components/sections/faq-section";
import { CategoryIntro, EmptyCatalog } from "@/components/sections/products/category-intro";
import {
  CompareTable,
  CreditCard,
  CreditHeaderFigures,
  ProcessTimeline,
  RatesNote,
} from "@/components/sections/products/credit-components";
import { SectionHeading } from "@/components/sections/section-heading";
import { PHOTOS } from "@/config/photos";
import { categoryMetadata, loadCategoryPage, loadProducts } from "@/lib/product-pages";
import { creditSummary, termsEffectiveFrom } from "@/lib/products";
import { withFallback } from "@/lib/strapi/fallback";
import { getRatesConfig } from "@/services/rates.service";
import type { RatesResult } from "@/types/domain/rates";

const PATH = "/productos/creditos";
const RATES_UNAVAILABLE: RatesResult = { available: false, reason: "CMS no disponible" };

export const generateMetadata = (): Promise<Metadata> => categoryMetadata("credits", PATH);

export default async function CreditsPage() {
  const [page, products, rates] = await Promise.all([
    loadCategoryPage("credits"),
    loadProducts("credit"),
    withFallback(getRatesConfig, RATES_UNAVAILABLE, "tasas"),
  ]);
  const summary = creditSummary(products);
  // Vigencia y fuente: las del `simulator-settings` validado; si no, las de los productos.
  const effectiveFrom = rates.available
    ? rates.config.effectiveFrom
    : products.map(termsEffectiveFrom).find(Boolean);
  const source = rates.available ? rates.config.source : undefined;

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[
          { name: "Productos", path: "/productos" },
          { name: page.header.title, path: PATH },
        ]}
        fallbackPoster={PHOTOS.productoEmprendedorComedor}
        aside={summary ? <CreditHeaderFigures summary={summary} /> : undefined}
      />

      {products.length ? (
        <section aria-labelledby="creditos" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="creditos"
              eyebrow="Nuestros créditos"
              title="Financiamiento a la medida de tu proyecto"
            />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <li key={product.slug}>
                  <CreditCard product={product} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <EmptyCatalog what="los créditos" />
      )}

      <ProcessTimeline steps={page.processSteps} />
      <CompareTable products={products} />
      <RatesNote effectiveFrom={effectiveFrom} source={source} />
      <CategoryIntro intro={page.intro} />
      <FaqSection items={page.faq} />
      {page.ctaBand ? <CtaBand band={page.ctaBand} /> : null}
    </>
  );
}
