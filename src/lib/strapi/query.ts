import qs from "qs";
import { mediaFields } from "./media";

/**
 * Construcción de queries REST de Strapi y fragmentos de `populate` reutilizables.
 *
 * Los `*_POPULATE` de cada service se componen con estos fragmentos. Strapi 5 no puebla
 * nada por defecto: un componente que falte aquí llega como `undefined`, y el mapper lo
 * convierte en lista vacía sin avisar. Por eso cada service tiene un test que compara su
 * populate con el fixture real (`services/*.test.ts`).
 */

export function buildQuery(params: Record<string, unknown>): string {
  return qs.stringify(params, { encodeValuesOnly: true });
}

/** Ruta + query, con `?` solo si hay query. */
export function endpoint(path: string, params?: Record<string, unknown>): string {
  const query = params ? buildQuery(params) : "";
  return query ? `${path}?${query}` : path;
}

export type Populate = true | { fields?: string[]; populate?: Record<string, Populate> };

export const MEDIA: Populate = { fields: mediaFields };

/** Componente sin media ni subcomponentes. */
export const PLAIN: Populate = true;

/** Componente cuyos únicos hijos poblables se listan aquí. */
export const nested = (populate: Record<string, Populate>): Populate => ({ populate });

export const LINK: Populate = PLAIN;
export const LIST_ITEM: Populate = PLAIN;
export const SEO: Populate = nested({ shareImage: MEDIA });
export const PAGE_HEADER: Populate = nested({ poster: MEDIA, links: LINK });
export const FEATURE: Populate = nested({ media: MEDIA });
export const STAT: Populate = PLAIN;
export const FAQ_ITEM: Populate = PLAIN;
export const CTA_BAND: Populate = nested({ links: LINK });
export const VIDEO: Populate = nested({ poster: MEDIA });
/** Con `size`: los documentos muestran su peso antes de abrirlos. */
export const ATTACHMENT: Populate = nested({ file: { fields: [...mediaFields, "size"] } });
