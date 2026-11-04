import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Lógica pura de la revalidación bajo demanda. El adaptador HTTP vive en
 * `src/app/api/revalidate/route.ts`, siguiendo el mismo reparto que las rutas de
 * simuladores: aquí las decisiones, allí el transporte.
 */

/**
 * Qué etiquetas de caché invalida cada content type de Strapi.
 *
 * Las claves son el `model` que envía el webhook (el `singularName` del content type, que
 * no siempre coincide con el nombre de la carpeta de la API). Los valores son las etiquetas que declaran
 * los services con `cacheTag`, así que este mapa es el contrato entre el CMS y la caché.
 * `revalidation.test.ts` comprueba que cada content type del CMS esté aquí o en `IGNORED`.
 */
const TAGS_BY_MODEL: Record<string, readonly string[]> = {
  // Globales
  "site-settings": ["site-settings"],
  navigation: ["navigation"],
  "not-found-page": ["not-found-page"],

  // Single types de página
  "home-page": ["home-page"],
  "savings-page": ["savings-page"],
  "credits-page": ["credits-page"],
  "investments-page": ["investments-page"],
  "services-page": ["services-page"],
  "simulators-page": ["simulators-page"],
  "about-page": ["about-page"],
  "governance-page": ["governance-page"],
  "social-responsibility-page": ["social-responsibility-page"],
  "careers-page": ["careers-page"],
  "transparency-page": ["transparency-page"],
  "contact-page": ["contact-page"],
  "complaints-page": ["complaints-page"],
  "faq-page": ["faq-page"],
  "financial-education-page": ["financial-education-page"],
  "online-banking-page": ["online-banking-page"],
  "legal-privacy": ["legal-privacy"],
  "legal-terms": ["legal-terms"],

  // Tasas: `getRatesConfig` lleva las dos etiquetas, así que editar un producto de
  // crédito también refresca los simuladores.
  "simulator-settings": ["simulator-settings"],

  // Colecciones (además, la etiqueta por slug la añade `planFor` desde `entry.slug`)
  product: ["products"],
  service: ["services"],
  // Las ofertas muestran el nombre de su agencia.
  agency: ["agencies", "jobs"],
  "job-offer": ["jobs"],
  "document-category": ["document-categories"],
  "rate-sheet": ["rate-sheets"],
};

/** Prefijo de la etiqueta por entrada (`product:consumo`) para los modelos que la tienen. */
const SLUG_TAG_PREFIX: Record<string, string> = {
  product: "product",
  service: "service",
  "document-category": "document-category",
};

/**
 * Modelos que llegan por el webhook pero no alimentan ninguna página: los formularios
 * entrantes (el equipo cambia su estado en el panel → `entry.update`) y `news-article`,
 * que sigue en el CMS aunque el sitio no tiene noticias (decisión del cliente, 2026-10-30).
 * Reconocidos para no confundirlos con un content type nuevo sin conectar.
 */
const IGNORED_MODELS = new Set(["contact-message", "complaint", "job-application", "news-article"]);

/** Todas las etiquetas de contenido: un media editado puede aparecer en cualquier página. */
const ALL_TAGS = [...new Set(Object.values(TAGS_BY_MODEL).flat())];

export interface RevalidationPlan {
  tags: string[];
  /**
   * `true` cuando el modelo no está en el mapa. No es un error del webhook: significa
   * que alguien creó un content type y nadie lo conectó a una etiqueta todavía.
   */
  unmapped: boolean;
}

export interface WebhookPayload {
  event?: string;
  model?: string | null;
  entry?: { slug?: unknown } | null;
}

/** Traduce el cuerpo del webhook a las etiquetas de caché que hay que invalidar. */
export function planFor(payload: WebhookPayload | null | undefined): RevalidationPlan {
  const event = payload?.event ?? "";
  const model = payload?.model ?? "";

  // `media.*` no trae `model`: el archivo puede estar en cualquier página.
  if (event.startsWith("media.")) return { tags: [...ALL_TAGS], unmapped: false };
  if (IGNORED_MODELS.has(model)) return { tags: [], unmapped: false };

  const tags = TAGS_BY_MODEL[model];
  if (!tags) return { tags: [], unmapped: true };

  const slug = payload?.entry?.slug;
  const prefix = SLUG_TAG_PREFIX[model];
  const slugTag = prefix && typeof slug === "string" && slug ? [`${prefix}:${slug}`] : [];
  return { tags: [...tags, ...slugTag], unmapped: false };
}

/** Los modelos reconocidos, para poder documentarlos y testearlos sin duplicar el mapa. */
export const KNOWN_MODELS = [...Object.keys(TAGS_BY_MODEL), ...IGNORED_MODELS];

/**
 * Compara el secreto recibido con el esperado sin filtrar información por el tiempo.
 *
 * Se comparan los hashes SHA-256 y no las cadenas: `timingSafeEqual` exige longitudes
 * iguales, y pasarle las cadenas crudas revelaría la longitud del secreto por la
 * excepción. Hashear primero iguala la longitud y elimina esa fuga.
 *
 * Se recortan los espacios de ambos lados a propósito. Copiar un secreto desde una
 * terminal arrastra un salto de línea, y tanto el panel del hosting como el campo de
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
