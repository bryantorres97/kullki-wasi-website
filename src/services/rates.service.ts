import { cacheLife, cacheTag } from "next/cache";
import { getStrapiData } from "@/lib/strapi/client";
import { PLAIN, endpoint } from "@/lib/strapi/query";
import { mapRatesConfig } from "@/mappers/rates.mapper";
import type { RatesResult } from "@/types/domain/rates";

/**
 * Tasas para los simuladores y las páginas que citan cifras (créditos, inversiones, tasas y
 * tarifas, portada). Las páginas se prerenderizan con el resultado incrustado: el navegador
 * nunca pide tasas al CMS.
 */

export const SIMULATOR_SETTINGS_ENDPOINT = endpoint("/api/simulator-settings", {
  populate: { investmentBands: PLAIN },
});

/**
 * Solo los campos que entran en `RatesConfig`: el esquema estricto rechaza cualquier otro,
 * así que pedir el producto entero haría fallar la validación.
 */
export const SIMULABLE_CREDITS_ENDPOINT = endpoint("/api/products", {
  filters: { kind: { $eq: "credit" }, simulable: { $eq: true } },
  fields: ["name", "slug", "order"],
  sort: ["order:asc", "name:asc"],
  pagination: { limit: 100 },
  populate: { creditTerms: PLAIN },
});

export async function getRatesConfig(): Promise<RatesResult> {
  "use cache";
  cacheTag("simulator-settings", "products");
  cacheLife("hours");
  // Sin `schema`: la validación estricta la hace el mapper y un fallo se traduce en
  // "no disponible", no en una excepción que tumbe la página.
  const [settings, products] = await Promise.all([
    getStrapiData<unknown>(SIMULATOR_SETTINGS_ENDPOINT),
    getStrapiData<unknown>(SIMULABLE_CREDITS_ENDPOINT),
  ]);
  return mapRatesConfig(settings.data, products.data);
}
