import { cacheLife, cacheTag } from "next/cache";
import { getStrapiData } from "@/lib/strapi/client";
import { FEATURE, LINK, MEDIA, PLAIN, SEO, endpoint, nested } from "@/lib/strapi/query";
import {
  navigationSchema,
  notFoundPageSchema,
  siteSettingsSchema,
} from "@/lib/strapi/schemas/site.schema";
import { mapNavigation, mapNotFoundPage, mapSiteSettings } from "@/mappers/site.mapper";
import type { Navigation, NotFoundPage, SiteSettings } from "@/types/domain/site";

/**
 * Globales del sitio. Se llaman desde el layout; al estar cacheados no acoplan cada página
 * a Strapi en runtime.
 */

export const SITE_SETTINGS_POPULATE = {
  logo: MEDIA,
  defaultSeo: SEO,
  announcement: PLAIN,
};

export const NAVIGATION_POPULATE = {
  main: nested({ children: LINK, featured: FEATURE }),
  footerColumns: nested({ links: LINK }),
  legalLinks: LINK,
};

export const NOT_FOUND_POPULATE = { links: LINK };

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site-settings");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/site-settings", { populate: SITE_SETTINGS_POPULATE }),
    { schema: siteSettingsSchema },
  );
  return mapSiteSettings(data);
}

export async function getNavigation(): Promise<Navigation> {
  "use cache";
  cacheTag("navigation");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/navigation", { populate: NAVIGATION_POPULATE }),
    { schema: navigationSchema },
  );
  return mapNavigation(data);
}

export async function getNotFoundPage(): Promise<NotFoundPage> {
  "use cache";
  cacheTag("not-found-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/not-found-page", { populate: NOT_FOUND_POPULATE }),
    { schema: notFoundPageSchema },
  );
  return mapNotFoundPage(data);
}
