import { z } from "zod";

/**
 * Variables de entorno del servidor, validadas de forma lazy.
 *
 * Importar este módulo nunca lanza: `next.config.ts` y los tests lo importan sin `.env`.
 * Cada grupo se valida la primera vez que se lee, y solo lo que ese grupo necesita: que
 * falte el token de formularios no debe tumbar las páginas de lectura.
 *
 * La URL pública del sitio NO vive aquí — está en `site-url.ts`, que necesita semántica
 * de fallback en vez de fallar.
 */

const nonEmpty = (name: string) => z.string().trim().min(1, `${name} no puede estar vacía`);

const strapiSchema = z.object({
  STRAPI_URL: z
    .url("STRAPI_URL debe ser una URL absoluta (ej. http://localhost:1337)")
    .transform((url) => url.replace(/\/+$/, "")),
  STRAPI_API_TOKEN: nonEmpty("STRAPI_API_TOKEN"),
});

const formsSchema = z.object({
  STRAPI_FORMS_TOKEN: nonEmpty("STRAPI_FORMS_TOKEN"),
  TURNSTILE_SECRET_KEY: nonEmpty("TURNSTILE_SECRET_KEY"),
});

function parse<S extends z.ZodType>(schema: S, group: string): z.output<S> {
  const parsed = schema.safeParse(process.env);
  if (parsed.success) return parsed.data;

  const detalle = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");

  throw new Error(
    `Variables de entorno de ${group} inválidas o ausentes:\n${detalle}\n\n` +
      `Copia .env.example a .env.local y completa los valores.`,
  );
}

let strapi: z.output<typeof strapiSchema> | null = null;
let forms: z.output<typeof formsSchema> | null = null;

export const env = {
  /** URL del CMS sin barra final. */
  get strapiUrl(): string {
    strapi ??= parse(strapiSchema, "Strapi");
    return strapi.STRAPI_URL;
  },
  /** Token read-only para el contenido público. */
  get strapiApiToken(): string {
    strapi ??= parse(strapiSchema, "Strapi");
    return strapi.STRAPI_API_TOKEN;
  },
  /** Token con permiso `create` solo en los content types de formularios. */
  get strapiFormsToken(): string {
    forms ??= parse(formsSchema, "formularios");
    return forms.STRAPI_FORMS_TOKEN;
  },
  get turnstileSecretKey(): string {
    forms ??= parse(formsSchema, "formularios");
    return forms.TURNSTILE_SECRET_KEY;
  },
};

/** Solo para tests: olvida los valores ya validados. */
export function resetEnvCache(): void {
  strapi = null;
  forms = null;
}

/**
 * Secreto compartido con el webhook de Strapi que dispara la revalidación.
 *
 * Deliberadamente FUERA de los esquemas estrictos: cuando falta, `/api/revalidate`
 * responde 503 y el sitio sigue refrescándose por `cacheLife` — se degrada, no se cae.
 */
export function getRevalidateSecret(): string | undefined {
  const secret = process.env.REVALIDATE_SECRET?.trim();
  return secret ? secret : undefined;
}

/** ID de medición de GA4. Sin él no se carga analítica ni se muestra el banner de cookies. */
export function getGaId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_GA_ID?.trim();
  return id ? id : undefined;
}
