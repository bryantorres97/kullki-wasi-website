import { readFileSync } from "node:fs";
import { join } from "node:path";
import { vi } from "vitest";
import type { Populate } from "@/lib/strapi/query";

/**
 * Utilidades para los tests de contrato de los services.
 *
 * Los fixtures son respuestas reales de la fase 2 (`npm run verify-api` en el CMS), pedidas
 * con un populate COMPLETO derivado de los `schema.json`. Eso permite dos comprobaciones:
 *
 *   1. El service, alimentado con el fixture, valida el schema y mapea sin lanzar.
 *   2. Su `*_POPULATE` cubre todo lo poblable que el fixture trae. Si alguien añade un
 *      componente en Strapi y regenera los fixtures, este test señala el populate que
 *      quedó corto, en vez de que el campo llegue `undefined` en silencio.
 */

const FIXTURES = join(process.cwd(), "src", "lib", "strapi", "__fixtures__");

export function readFixture(name: string): { data: unknown; meta?: unknown } {
  return JSON.parse(readFileSync(join(FIXTURES, `${name}.json`), "utf8"));
}

/** Hace que todo `fetch` devuelva el fixture indicado y registra las URLs pedidas. */
export function stubFetchWith(name: string | ((url: string) => string)) {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      calls.push(url);
      const fixture = typeof name === "function" ? name(url) : name;
      return { ok: true, status: 200, json: async () => readFixture(fixture) };
    }),
  );
  return calls;
}

export function stubStrapiEnv() {
  vi.stubEnv("STRAPI_URL", "http://localhost:1337");
  vi.stubEnv("STRAPI_API_TOKEN", "token-de-prueba");
}

const isMedia = (value: object) => "url" in value && ("mime" in value || "hash" in value);
const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

/**
 * Rutas poblables del fixture que el populate no pide. Vacío = cobertura completa.
 *
 * `jsonFields` excluye campos `json` de Strapi (objetos/arrays que no se pueblan).
 */
export function missingPopulate(
  data: unknown,
  populate: Record<string, Populate>,
  jsonFields: readonly string[] = [],
  prefix = "",
): string[] {
  const entries = Array.isArray(data) ? data : [data];
  const missing = new Set<string>();

  for (const item of entries) {
    if (!isPlainObject(item)) continue;
    for (const [key, value] of Object.entries(item)) {
      if (jsonFields.includes(key) || value == null) continue;
      const sample = Array.isArray(value) ? value.find(isPlainObject) : value;
      if (!isPlainObject(sample)) continue;

      const path = `${prefix}${key}`;
      const rule = populate[key];
      if (rule === undefined) {
        missing.add(path);
        continue;
      }
      if (isMedia(sample) || rule === true) {
        // `true` en un componente con hijos poblables los dejaría fuera.
        if (rule === true && !isMedia(sample)) {
          for (const nestedKey of Object.keys(sample)) {
            const v = sample[nestedKey];
            const s = Array.isArray(v) ? v.find(isPlainObject) : v;
            if (isPlainObject(s) && !jsonFields.includes(nestedKey))
              missing.add(`${path}.${nestedKey}`);
          }
        }
        continue;
      }
      for (const m of missingPopulate(value, rule.populate ?? {}, jsonFields, `${path}.`)) {
        missing.add(m);
      }
    }
  }
  return [...missing];
}
