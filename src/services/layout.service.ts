import { NAVIGATION_FALLBACK } from "@/config/navigation.fallback";
import { withFallback } from "@/lib/strapi/fallback";
import { mapSiteSettings } from "@/mappers/site.mapper";
import type { Navigation, SiteSettings } from "@/types/domain/site";
import { getProducts } from "./product.service";
import { getNavigation, getSiteSettings } from "./site.service";

/**
 * Datos del chasis (header, footer, botón de WhatsApp). A diferencia del resto de services,
 * NUNCA lanza: si el CMS no responde, el layout se pinta con los valores de reserva de
 * `config/` y el contenido de la página decide por su cuenta cómo degradarse.
 */

export interface LayoutData {
  settings: SiteSettings;
  navigation: Navigation;
  /** Tasa nominal más baja de los créditos publicados, para el mega-menú («desde 15,5 %»). */
  creditRateFrom?: number;
}

export function lowestCreditRate(rates: readonly (number | undefined)[]): number | undefined {
  const valid = rates.filter((rate): rate is number => typeof rate === "number" && rate > 0);
  return valid.length ? Math.min(...valid) : undefined;
}

/** Una lista vaciada en el panel (sin menú, sin columnas) cae a la de reserva, por partes. */
export function withFallbackLists(navigation: Navigation): Navigation {
  return {
    main: navigation.main.length ? navigation.main : NAVIGATION_FALLBACK.main,
    footerColumns: navigation.footerColumns.length
      ? navigation.footerColumns
      : NAVIGATION_FALLBACK.footerColumns,
    legalLinks: navigation.legalLinks.length
      ? navigation.legalLinks
      : NAVIGATION_FALLBACK.legalLinks,
  };
}

export async function getLayoutData(): Promise<LayoutData> {
  const [settings, navigation, credits] = await Promise.all([
    // `mapSiteSettings` sin campos ya produce los contactos de reserva de `config/institution.ts`.
    withFallback(getSiteSettings, mapSiteSettings({ id: 0, documentId: "" }), "site-settings"),
    withFallback(getNavigation, NAVIGATION_FALLBACK, "navigation"),
    withFallback(() => getProducts("credit"), [], "products(credit)"),
  ]);

  return {
    settings,
    navigation: withFallbackLists(navigation),
    creditRateFrom: lowestCreditRate(credits.map((product) => product.creditTerms?.annualRate)),
  };
}
