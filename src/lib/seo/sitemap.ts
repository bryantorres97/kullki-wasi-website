import type { MetadataRoute } from "next";
import { STATIC_ROUTES, documentCategoryHref, productHref, serviceHref } from "@/config/routes";
import { absoluteUrl } from "./metadata";

export interface DynamicRoutes {
  savings: string[];
  credits: string[];
  investments: string[];
  services: string[];
  categories: string[];
  governanceCategories?: string[];
}

/**
 * Construye el sitemap. Puro para poder probarlo; `app/sitemap.ts` reúne los slugs.
 *
 * Sin `lastModified`: declarar «ahora» en todas las rutas equivale a no dar información de
 * frescura, y el CMS no expone aún la fecha de edición en los listados.
 */
export function buildSitemap(routes: DynamicRoutes): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number, changeFrequency: "weekly" | "monthly") => ({
    url: absoluteUrl(path),
    changeFrequency,
    priority,
  });

  const all: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES.map(({ path, priority, changeFrequency }) => ({
      url: absoluteUrl(path),
      priority,
      changeFrequency,
    })),
    ...routes.savings.map((slug) => entry(productHref("savings", slug), 0.7, "monthly")),
    ...routes.credits.map((slug) => entry(productHref("credit", slug), 0.8, "monthly")),
    ...routes.investments.map((slug) => entry(productHref("investment", slug), 0.7, "monthly")),
    ...routes.services.map((slug) => entry(serviceHref(slug), 0.6, "monthly")),
    ...routes.categories.map((slug) => entry(documentCategoryHref(slug), 0.6, "monthly")),
    ...(routes.governanceCategories ?? []).map((slug) =>
      entry(documentCategoryHref(slug, "gobernanza"), 0.5, "monthly"),
    ),
  ];

  // Una ficha cuyo slug coincide con una ruta fija no se duplica.
  const seen = new Set<string>();
  return all.filter((item) => (seen.has(item.url) ? false : (seen.add(item.url), true)));
}
