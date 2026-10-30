import type { ProductKind } from "@/types/domain/product";

/**
 * Rutas que se construyen a partir de datos del CMS. Un solo sitio para que el sitemap, los
 * mappers y los enlaces no vuelvan a discrepar.
 */

export const PRODUCT_BASE: Record<ProductKind, string> = {
  savings: "/productos/ahorros",
  credit: "/productos/creditos",
  investment: "/productos/inversiones",
};

export const productHref = (kind: ProductKind, slug: string) => `${PRODUCT_BASE[kind]}/${slug}`;
export const serviceHref = (slug: string) => `/productos/servicios/${slug}`;
export const newsHref = (slug: string) => `/noticias/${slug}`;
export const documentCategoryHref = (slug: string) => `/transparencia/${slug}`;

/**
 * Segmentos estáticos bajo `/transparencia` que una categoría NO puede ocupar: la ruta
 * estática gana a `[categoria]` y la categoría quedaría inaccesible.
 */
export const RESERVED_TRANSPARENCY_SLUGS = new Set(["tasas-y-tarifas"]);
