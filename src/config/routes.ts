import type { ProductKind } from "@/types/domain/product";
import type { DocumentSection } from "@/types/domain/transparency";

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

export const DOCUMENT_SECTION_BASE: Record<DocumentSection, string> = {
  transparencia: "/transparencia",
  gobernanza: "/nosotros/gobernanza",
};

export const documentCategoryHref = (slug: string, section: DocumentSection = "transparencia") =>
  `${DOCUMENT_SECTION_BASE[section]}/${slug}`;

/**
 * Segmentos estáticos bajo `/transparencia` que una categoría NO puede ocupar: la ruta
 * estática gana a `[categoria]` y la categoría quedaría inaccesible.
 */
export const RESERVED_TRANSPARENCY_SLUGS = new Set(["tasas-y-tarifas"]);

/**
 * Secciones que el sitio ya no tiene pero que el CMS todavía puede enlazar. Las noticias se
 * retiraron por decisión del cliente (2026-10-30) y Strapi conserva enlaces a ellas en menús,
 * banners y textos: los mappers los descartan para que nunca se vea un enlace roto.
 */
const REMOVED_PATHS: readonly string[] = ["/noticias"];

/** ¿El enlace (interno) apunta a una sección retirada? Ignora query, ancla y `/` final. */
export function isRemovedPath(href: string): boolean {
  const path = href.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
  return REMOVED_PATHS.some((removed) => path === removed || path.startsWith(`${removed}/`));
}

type ChangeFrequency = "daily" | "weekly" | "monthly" | "yearly";

/**
 * Rutas fijas del sitio (mapa de PLAN §3) con su prioridad para el sitemap. Las dinámicas
 * (fichas, servicios, categorías) las añade `sitemap.ts` desde el CMS.
 */
export const STATIC_ROUTES: readonly {
  path: string;
  priority: number;
  changeFrequency: ChangeFrequency;
}[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/productos", priority: 0.9, changeFrequency: "monthly" },
  { path: "/productos/ahorros", priority: 0.9, changeFrequency: "monthly" },
  { path: "/productos/creditos", priority: 0.9, changeFrequency: "monthly" },
  { path: "/productos/inversiones", priority: 0.9, changeFrequency: "monthly" },
  { path: "/productos/servicios", priority: 0.7, changeFrequency: "monthly" },
  { path: "/simuladores", priority: 0.9, changeFrequency: "monthly" },
  { path: "/agencias", priority: 0.8, changeFrequency: "monthly" },
  { path: "/contacto", priority: 0.8, changeFrequency: "monthly" },
  { path: "/transparencia", priority: 0.8, changeFrequency: "weekly" },
  { path: "/transparencia/tasas-y-tarifas", priority: 0.8, changeFrequency: "weekly" },
  { path: "/kullki-online", priority: 0.7, changeFrequency: "monthly" },
  { path: "/nosotros", priority: 0.7, changeFrequency: "monthly" },
  { path: "/educacion-financiera", priority: 0.6, changeFrequency: "monthly" },
  { path: "/nosotros/trabaja-con-nosotros", priority: 0.6, changeFrequency: "weekly" },
  { path: "/preguntas-frecuentes", priority: 0.6, changeFrequency: "monthly" },
  { path: "/nosotros/gobernanza", priority: 0.5, changeFrequency: "monthly" },
  { path: "/nosotros/responsabilidad-social", priority: 0.5, changeFrequency: "monthly" },
  { path: "/quejas-reclamos", priority: 0.4, changeFrequency: "monthly" },
  { path: "/legal/terminos", priority: 0.2, changeFrequency: "yearly" },
  { path: "/legal/privacidad", priority: 0.2, changeFrequency: "yearly" },
];
