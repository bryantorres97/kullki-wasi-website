import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { CtaBand } from "@/components/sections/cta-band";
import { FaqSection } from "@/components/sections/faq-section";
import { CategoryIntro, EmptyCatalog } from "@/components/sections/products/category-intro";
import {
  HormiguitaAccount,
  SavingsAccount,
  SavingsSelector,
} from "@/components/sections/products/savings-account";
import { SavingsFinder } from "@/components/sections/products/savings-finder";
import { PHOTOS } from "@/config/photos";
import { categoryMetadata, loadCategoryPage, loadProducts } from "@/lib/product-pages";

const PATH = "/productos/ahorros";

export const generateMetadata = (): Promise<Metadata> => categoryMetadata("savings", PATH);

/** La cuenta infantil se reconoce por su público, no por su slug. */
const isKids = (audience: string) => audience === "ninos";

export default async function SavingsPage() {
  const [page, products] = await Promise.all([
    loadCategoryPage("savings"),
    loadProducts("savings"),
  ]);

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[
          { name: "Productos", path: "/productos" },
          { name: page.header.title, path: PATH },
        ]}
        fallbackPoster={PHOTOS.ahorroFamiliaAlcancia}
      />

      {products.length ? (
        <>
          <SavingsFinder products={products} />
          <SavingsSelector products={products} />
          {products.map((product, i) =>
            isKids(product.audience) ? (
              <HormiguitaAccount key={product.slug} product={product} />
            ) : (
              <SavingsAccount key={product.slug} product={product} reverse={i % 2 === 1} />
            ),
          )}
        </>
      ) : (
        <EmptyCatalog what="las cuentas de ahorro" />
      )}

      <CategoryIntro intro={page.intro} className="border-t border-surface-200" />
      <FaqSection items={page.faq} />
      {page.ctaBand ? <CtaBand band={page.ctaBand} /> : null}
    </>
  );
}
