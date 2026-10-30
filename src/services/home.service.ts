import { cacheLife, cacheTag } from "next/cache";
import { getStrapiData } from "@/lib/strapi/client";
import { CTA_BAND, LINK, MEDIA, SEO, STAT, endpoint, nested } from "@/lib/strapi/query";
import { homePageSchema } from "@/lib/strapi/schemas/home-page.schema";
import { mapHomePage } from "@/mappers/home.mapper";
import type { HomePage } from "@/types/domain/home";

export const HOME_POPULATE = {
  slides: nested({ image: MEDIA, imageMobile: MEDIA, links: LINK }),
  products: nested({ media: MEDIA }),
  stats: STAT,
  promo: nested({ media: MEDIA, links: LINK }),
  popup: MEDIA,
  ctaBand: CTA_BAND,
  seo: SEO,
};

export const HOME_ENDPOINT = endpoint("/api/home-page", { populate: HOME_POPULATE });

export async function getHomePage(): Promise<HomePage> {
  "use cache";
  cacheTag("home-page");
  // Red de seguridad si el webhook falla: como mucho, unas horas de contenido viejo.
  cacheLife("hours");
  const { data } = await getStrapiData(HOME_ENDPOINT, { schema: homePageSchema });
  return mapHomePage(data);
}
