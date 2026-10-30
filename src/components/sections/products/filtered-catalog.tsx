"use client";

import { useSearchParams } from "next/navigation";
import { parseAudience } from "@/lib/products";
import type { Product, Service } from "@/types/domain/product";
import { ProductCatalog } from "./product-catalog";

/**
 * Lee `?para=` y repinta el catálogo. Va dentro de un `Suspense` cuyo fallback es el mismo
 * catálogo con «Todos»: el HTML prerenderizado ya trae todos los productos.
 */
export function FilteredCatalog(props: { products: Product[]; services: Service[] }) {
  const filter = parseAudience(useSearchParams().get("para"));
  return <ProductCatalog {...props} filter={filter} />;
}
