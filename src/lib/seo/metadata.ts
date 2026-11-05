import type { Metadata } from "next";
import { siteUrl } from "@/config/site-url";
import { EMAIL, HEADQUARTERS, LEGAL_NAME, PHONES, SHORT_NAME, SOCIAL } from "@/config/institution";

/**
 * Metadatos por página, en un solo sitio.
 *
 * Este archivo es el que `layout.tsx` daba por existente desde hace tiempo: su comentario
 * explica que el canonical se quitó del layout raíz —porque Next lo heredaba a las 20
 * rutas y todas acababan declarando canonical hacia la portada— y que cada página fijaría
 * el suyo con `pageMetadata()`. Esa mitad nunca se escribió, así que hasta ahora el sitio
 * no emitía canonical en ninguna parte.
 */

/**
 * Identidad de la cooperativa para metadatos y datos estructurados. Deriva de
 * `config/institution.ts` para no duplicar teléfonos, dirección ni redes.
 */
export const ORGANIZATION = {
  name: LEGAL_NAME,
  shortName: SHORT_NAME,
  description:
    "Cooperativa de ahorro y crédito ecuatoriana con productos financieros, simuladores, educación financiera y atención personalizada.",
  telephone: PHONES.mainE164,
  email: EMAIL,
  address: HEADQUARTERS,
  // Raster cuadrado: es lo que Google acepta con seguridad como logo de organización.
  logo: "/brand/icon-512.png",
  social: Object.values(SOCIAL),
} as const;

/** Imagen social por defecto: la genera `src/app/opengraph-image.tsx`. */
const DEFAULT_OG_IMAGE = "/opengraph-image";

/**
 * El CMS suele traer «Producto | Kullki Wasi» en `metaTitle`, y la plantilla del layout ya
 * añade la marca: sin esto saldría dos veces en la pestaña.
 */
export const withoutBrandSuffix = (title: string) =>
  title.replace(/\s*\|\s*(COAC\s+)?Kullki Wasi\s*$/i, "");

export interface PageMetadataInput {
  /**
   * Título SIN la marca. El layout raíz añade « | COAC Kullki Wasi» con su plantilla.
   *
   * Para la portada se pasa `{ absolute: "…" }`, que salta la plantilla — si no, el
   * nombre de la cooperativa saldría dos veces en la misma pestaña.
   */
  title: string | { absolute: string };
  description: string;
  /** Ruta desde la raíz, con barra inicial y sin barra final. La portada es `"/"`. */
  path: string;
  /** Imagen social propia de la página. Por defecto, la generada para el sitio. */
  image?: string;
  /** Excluye la página de los buscadores sin tocar el resto del sitio. */
  noindex?: boolean;
}

/**
 * Construye los metadatos de una página con su canonical absoluto y su Open Graph.
 *
 * No fija `robots` salvo que se pida `noindex`: el layout raíz ya decide la indexación de
 * todo el sitio a partir de `SITE_INDEXABLE`, y sobrescribirlo aquí desactivaría ese
 * interruptor sin que se note.
 */
export function pageMetadata({
  title: rawTitle,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  noindex = false,
}: PageMetadataInput): Metadata {
  const title = typeof rawTitle === "string" ? withoutBrandSuffix(rawTitle) : rawTitle;
  const canonical = normalizePath(path);
  // El título plano para Open Graph: las redes no aplican la plantilla de Next, así que
  // sin la marca aparecería un título suelto sin contexto de quién lo publica.
  const socialTitle =
    typeof title === "string" ? `${title} | ${ORGANIZATION.shortName}` : title.absolute;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "es_EC",
      siteName: ORGANIZATION.shortName,
      title: socialTitle,
      description,
      url: canonical,
      images: [{ url: image, width: 1200, height: 630, alt: socialTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Normaliza a `/ruta` sin barra final, para que el canonical sea estable. */
function normalizePath(path: string): string {
  if (!path.startsWith("/")) path = `/${path}`;
  return path.length > 1 ? path.replace(/\/+$/, "") : "/";
}

/** URL absoluta a partir de una ruta del sitio, para los datos estructurados. */
export function absoluteUrl(path: string): string {
  return `${siteUrl}${normalizePath(path)}`;
}
