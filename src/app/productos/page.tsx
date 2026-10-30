import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { FilteredCatalog } from "@/components/sections/products/filtered-catalog";
import { ProductCatalog } from "@/components/sections/products/product-catalog";
import { loadProducts, loadServices } from "@/lib/product-pages";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Nuestros productos",
  description:
    "Cuentas de ahorro, créditos, inversiones a plazo fijo y servicios de la Cooperativa Kullki Wasi.",
  path: "/productos",
});

export default async function ProductsPage() {
  const [products, services] = await Promise.all([loadProducts(), loadServices()]);

  return (
    <>
      <PageHeader
        variant="plain"
        crumbs={[{ name: "Productos", path: "/productos" }]}
        header={{
          eyebrow: "Productos",
          title: "Nuestros productos",
          intro: "Ahorra, financia tus proyectos e invierte con una cooperativa que te conoce.",
          links: [],
        }}
      />
      <div className="shell section-y">
        {products.length === 0 && services.length === 0 ? (
          <p role="status" className="text-body-lg text-ink-muted">
            No pudimos cargar el catálogo en este momento. Intenta de nuevo en unos minutos o
            llámanos a nuestras agencias.
          </p>
        ) : (
          <Suspense
            fallback={<ProductCatalog products={products} services={services} filter="todos" />}
          >
            <FilteredCatalog products={products} services={services} />
          </Suspense>
        )}
      </div>
    </>
  );
}
