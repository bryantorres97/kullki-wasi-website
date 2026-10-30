import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { mapCategoryPage } from "@/mappers/product.mapper";
import {
  CATEGORY_PAGES,
  getCategoryPage,
  getProducts,
  getServices,
  type CategoryKind,
} from "@/services/product.service";
import type { CategoryPage, Product, ProductKind, Service } from "@/types/domain/product";

/**
 * Cargadores de los listados de `/productos/*`. Un listado sin CMS sigue en pie con su
 * título y un aviso; las fichas (`[slug]`) NO usan reserva: su contenido es el CMS.
 */

export const loadCategoryPage = (kind: CategoryKind): Promise<CategoryPage> =>
  withFallback(
    () => getCategoryPage(kind),
    mapCategoryPage({ id: 0, documentId: "" }, CATEGORY_PAGES[kind].title),
    `${kind}-page`,
  );

export const loadProducts = (kind?: ProductKind): Promise<Product[]> =>
  withFallback(() => getProducts(kind), [], kind ? `productos (${kind})` : "productos");

export const loadServices = (): Promise<Service[]> => withFallback(getServices, [], "servicios");

/** Metadatos de un listado desde su `seo` (o su cabecera) en el CMS. */
export async function categoryMetadata(kind: CategoryKind, path: string): Promise<Metadata> {
  const page = await loadCategoryPage(kind);
  return pageMetadata({
    title: page.seo.title ?? page.header.title,
    description:
      page.seo.description ??
      page.header.intro ??
      `${page.header.title} de la Cooperativa Kullki Wasi.`,
    path,
    image: page.seo.image?.src,
  });
}
