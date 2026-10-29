import type { ZodType } from "zod";
import { env } from "@/config/env";

/**
 * Cliente HTTP de Strapi: autenticación, timeout, reintentos y validación de contrato.
 *
 * NO cachea. La caché vive en `src/services/*` con `"use cache"` + `cacheTag` +
 * `cacheLife`, que es donde se decide qué etiqueta invalida cada webhook.
 */

/**
 * Sobre de respuesta de Strapi. `meta` queda como `unknown` aquí; las colecciones
 * paginadas (noticias) declaran `meta.pagination` en su propio esquema (fase 3).
 */
export interface StrapiResponse<T> {
  data: T;
  meta?: unknown;
}

interface StrapiErrorResponse {
  error: {
    status: number;
    name: string;
    message: string;
    details: unknown;
  };
}

/** Strapi respondió, pero con un status de error (404, 403, 500…). */
export class StrapiHttpError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly endpoint: string,
  ) {
    super(message);
    this.name = "StrapiHttpError";
  }
}

/** No se pudo alcanzar Strapi: DNS, timeout, servicio caído. */
export class StrapiNetworkError extends Error {
  constructor(
    readonly endpoint: string,
    options?: { cause?: unknown },
  ) {
    super("No se pudo conectar con el servidor. Intente más tarde.", options);
    this.name = "StrapiNetworkError";
  }
}

/**
 * Strapi respondió 200, pero con una forma que no es la que el sitio espera.
 *
 * Es el error que faltaba. Antes, renombrar un campo en el CMS producía un `TypeError`
 * anónimo en mitad de un mapper — "Cannot read properties of null" — sin decir qué
 * content type ni qué campo. Este nombra las dos cosas, que es la diferencia entre
 * diagnosticar en un minuto o pasar media mañana bisecando.
 */
export class StrapiContractError extends Error {
  constructor(
    readonly endpoint: string,
    readonly issues: string[],
    options?: { cause?: unknown },
  ) {
    super(
      `La respuesta de ${endpoint} no coincide con el contrato esperado:\n` +
        issues.map((issue) => `  - ${issue}`).join("\n"),
      options,
    );
    this.name = "StrapiContractError";
  }
}

/** Códigos que merecen reintento: fallos transitorios del CMS, no del contenido. */
const RETRYABLE_STATUS = new Set([502, 503, 504]);
const MAX_ATTEMPTS = 3;

/**
 * Generoso a propósito. El objetivo del timeout es cortar un cuelgue indefinido, NO
 * castigar a un CMS lento que sí responde: medido contra este Strapi, las consultas con
 * `populate` tardan entre 3,6 y 7,9 s. Un valor de 8 s hacía fallar el build por
 * milisegundos, que es peor que no tener timeout. Con 3 intentos el peor caso son ~62 s,
 * acotado y muy por debajo del límite de un build.
 */
const DEFAULT_TIMEOUT_MS = 20_000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export interface StrapiRequestOptions<T> {
  /**
   * Esquema Zod con la forma esperada. Si se pasa, la respuesta se valida antes de
   * devolverla y un desajuste lanza `StrapiContractError` en vez de reventar más tarde
   * dentro de un mapper.
   */
  schema?: ZodType<T>;
  /** Sube el límite para un endpoint que se sabe pesado. */
  timeoutMs?: number;
}

export async function getStrapiData<T>(
  endpoint: string,
  options: StrapiRequestOptions<T> = {},
): Promise<StrapiResponse<T>> {
  const { schema, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  const payload = await fetchWithRetry<T>(endpoint, timeoutMs);

  if (!schema) return payload;

  const result = schema.safeParse(payload.data);
  if (!result.success) {
    const issues = result.error.issues.map(
      (issue) => `${issue.path.join(".") || "(raíz)"}: ${issue.message}`,
    );
    console.error(`🚨 [Strapi Contract Error] Endpoint: ${endpoint}\n${issues.join("\n")}`);
    throw new StrapiContractError(endpoint, issues, { cause: result.error });
  }

  return { ...payload, data: result.data };
}

async function fetchWithRetry<T>(endpoint: string, timeoutMs: number): Promise<StrapiResponse<T>> {
  // Fuera del bucle y del try a propósito: un .env incompleto es un error de
  // configuración, no una caída de red, y no tiene sentido reintentarlo.
  const url = `${env.strapiUrl}${endpoint}`;
  const headers = {
    Accept: "application/json",
    Authorization: `Bearer ${env.strapiApiToken}`,
  };
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let response: Response;

    // El try envuelve SOLO el fetch. Antes abarcaba también el chequeo de `!response.ok`,
    // así que el `throw` con el mensaje específico de Strapi caía en su propio catch y se
    // reemplazaba por "No se pudo conectar con el servidor": todo 404/403/500 del CMS se
    // reportaba como caída de red, y `strapiMessage` nunca llegaba a la UI.
    try {
      response = await fetch(url, {
        // Sin esto, un Strapi que acepta la conexión y no responde deja el render
        // colgado indefinidamente: el caso de un CMS saturado, que es más frecuente
        // que el de un CMS caído.
        signal: AbortSignal.timeout(timeoutMs),
        headers,
      });
    } catch (error) {
      lastError = error;
      if (attempt < MAX_ATTEMPTS) {
        await wait(2 ** (attempt - 1) * 250);
        continue;
      }
      console.error(
        `🚨 [Strapi Network Error] Imposible conectar al endpoint ${endpoint} tras ${MAX_ATTEMPTS} intentos:`,
        error,
      );
      throw new StrapiNetworkError(endpoint, { cause: error });
    }

    if (response.ok) {
      // La lectura del cuerpo va dentro del try/retry a propósito: el AbortSignal
      // cubre también el streaming de la respuesta, así que un timeout aquí producía
      // un TimeoutError crudo —sin endpoint y sin reintento— en vez de un error de
      // dominio.
      try {
        return (await response.json()) as StrapiResponse<T>;
      } catch (error) {
        lastError = error;
        if (attempt < MAX_ATTEMPTS) {
          await wait(2 ** (attempt - 1) * 250);
          continue;
        }
        console.error(`🚨 [Strapi Network Error] Respuesta ilegible de ${endpoint}:`, error);
        throw new StrapiNetworkError(endpoint, { cause: error });
      }
    }

    // Un 4xx es una respuesta definitiva sobre el contenido: reintentarlo solo retrasa
    // el error. Solo los 5xx transitorios se reintentan.
    if (RETRYABLE_STATUS.has(response.status) && attempt < MAX_ATTEMPTS) {
      await wait(2 ** (attempt - 1) * 250);
      continue;
    }

    const errorData = (await response.json().catch(() => null)) as StrapiErrorResponse | null;
    const strapiMessage = errorData?.error?.message || response.statusText;

    console.error(
      `🚨 [Strapi HTTP Error] Endpoint: ${endpoint} | Status: ${response.status} | Mensaje: ${strapiMessage}`,
    );

    throw new StrapiHttpError(strapiMessage, response.status, endpoint);
  }

  // Inalcanzable: el bucle o devuelve o lanza. Está por exhaustividad del tipo.
  throw new StrapiNetworkError(endpoint, { cause: lastError });
}
