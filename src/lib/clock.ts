import { cacheLife } from "next/cache";
import { yearsOfService } from "@/config/institution";

/**
 * Hora «actual» para el render prerenderizado. Con Cache Components leer el reloj durante
 * el prerender exige cachearlo: se acepta hasta una hora de desfase, el mismo margen que
 * `cacheLife('hours')` ya da al contenido. Para vigencias (promos) y antigüedad, sobra.
 */
export async function cachedNow(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return Date.now();
}

export async function cachedYearsOfService(): Promise<number> {
  return yearsOfService(new Date(await cachedNow()));
}
