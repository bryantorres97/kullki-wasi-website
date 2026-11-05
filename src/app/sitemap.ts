import type { MetadataRoute } from "next";
import { buildSitemap } from "@/lib/seo/sitemap";
import { getProductSlugs, getServiceSlugs } from "@/services/product.service";
import { getDocumentCategorySlugs } from "@/services/transparency.service";

/**
 * Si el CMS falla, se publica el sitemap con lo que sí se pudo leer: un sitemap incompleto
 * es mejor que un 500, que hace que el rastreador deje de pedirlo.
 */
async function slugs(load: () => Promise<string[]>, what: string): Promise<string[]> {
  try {
    return await load();
  } catch (error) {
    console.error(`[sitemap] ${what} no disponible:`, error);
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [savings, credits, investments, services, categories, governanceCategories] =
    await Promise.all([
      slugs(() => getProductSlugs("savings"), "ahorros"),
      slugs(() => getProductSlugs("credit"), "créditos"),
      slugs(() => getProductSlugs("investment"), "inversiones"),
      slugs(getServiceSlugs, "servicios"),
      slugs(() => getDocumentCategorySlugs("transparencia"), "categorías de transparencia"),
      slugs(() => getDocumentCategorySlugs("gobernanza"), "categorías de gobernanza"),
    ]);
  return buildSitemap({
    savings,
    credits,
    investments,
    services,
    categories,
    governanceCategories,
  });
}
