import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Lógica pura de la revalidación bajo demanda. El adaptador HTTP vive en
 * `src/app/api/revalidate/route.ts`, siguiendo el mismo reparto que las rutas de
 * simuladores: aquí las decisiones, allí el transporte.
 */

/**
 * Qué etiquetas de caché invalida cada content type de Strapi.
 *
 * Las claves son los `model` que Strapi envía en el webhook (el API ID singular). Los
 * valores son las etiquetas que los servicios pasan a `getStrapiData`, así que este mapa
 * es el contrato entre el CMS y la caché del sitio.
 *
 * Sobre los documentos: `document-period` y `legal-document` son COMPONENTES dentro de
 * `document-category`, no content types —no tienen `documentId`—, así que Strapi no emite
 * webhook propio para ellos: editarlos llega como un evento de la categoría que los
 * contiene. Se mapean igualmente por si algún día se promueven a content type, y porque
 * apuntan a la misma etiqueta de todos modos.
 */
const TAGS_BY_MODEL: Record<string, readonly string[]> = {
  // Single types
  inicio: ["home"],
  contact: ["contact"],
  institucion: ["about"],
  gobernanza: ["government"],
  servicio: ["services"],
  "responsabilidad-social": ["social-responsibility"],
  "oferta-laboral": ["jobs"],

  // Páginas de producto: cada una invalida su propia variante y la etiqueta general.
  ahorro: ["products", "products:ahorro"],
  credito: ["products", "products:credito"],
  inversion: ["products", "products:inversion"],

  // Colecciones
  agency: ["agencies"],
  "job-offer": ["jobs"],
  "document-category": ["document-categories"],

  // Componentes de `document-category`. Hoy no emiten webhook propio; ver nota de arriba.
  "document-period": ["document-categories"],
  "legal-document": ["document-categories"],
};

export interface RevalidationPlan {
  tags: string[];
  /**
   * `true` cuando el modelo no está en el mapa. No es un error del webhook: significa
   * que alguien creó un content type y nadie lo conectó a una etiqueta todavía.
   */
  unmapped: boolean;
}

/** Traduce el `model` del webhook a las etiquetas de caché que hay que invalidar. */
export function planFor(model: string | undefined | null): RevalidationPlan {
  if (!model) return { tags: [], unmapped: true };

  const tags = TAGS_BY_MODEL[model];
  return tags ? { tags: [...tags], unmapped: false } : { tags: [], unmapped: true };
}

/** Los modelos reconocidos, para poder documentarlos y testearlos sin duplicar el mapa. */
export const KNOWN_MODELS = Object.keys(TAGS_BY_MODEL);

/**
 * Compara el secreto recibido con el esperado sin filtrar información por el tiempo.
 *
 * Se comparan los hashes SHA-256 y no las cadenas: `timingSafeEqual` exige longitudes
 * iguales, y pasarle las cadenas crudas revelaría la longitud del secreto por la
 * excepción. Hashear primero iguala la longitud y elimina esa fuga.
 *
 * Se recortan los espacios de ambos lados a propósito. Copiar un secreto desde una
 * terminal arrastra un salto de línea, y tanto el panel de Vercel como el campo de
 * cabeceras de Strapi lo conservan: dos valores visualmente idénticos que no coinciden
 * byte a byte. Un secreto que solo difiere en espacios circundantes no es otro secreto,
 * así que tratarlos como iguales no debilita nada y elimina una tarde de depuración.
 */
export function secretMatches(
  provided: string | null | undefined,
  expected: string | undefined,
): boolean {
  const recibido = provided?.trim();
  const esperado = expected?.trim();
  if (!esperado || !recibido) return false;

  const a = createHash("sha256").update(recibido).digest();
  const b = createHash("sha256").update(esperado).digest();
  return timingSafeEqual(a, b);
}

/**
 * Pista de diagnóstico para el log del servidor cuando el secreto no coincide.
 *
 * Devuelve si las longitudes cuadran, nunca los valores ni las longitudes en sí: basta
 * para distinguir "llegó otro secreto" de "llegó el mismo con algo pegado", que son los
 * dos únicos casos que se dan en la práctica.
 */
export function mismatchHint(
  provided: string | null | undefined,
  expected: string | undefined,
): string {
  if (!provided) return "no llegó ninguna cabecera con el secreto";
  if (provided.trim().length === (expected ?? "").trim().length) {
    return "misma longitud, contenido distinto: revisa que sea el valor del entorno correcto";
  }
  return "longitudes distintas: probablemente se copió incompleto o con caracteres de más";
}

/** Extrae el secreto de la petición: cabecera propia o `Authorization: Bearer`. */
export function extractSecret(headers: Headers): string | null {
  const direct = headers.get("x-revalidate-secret");
  if (direct) return direct;

  const auth = headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();

  return null;
}
