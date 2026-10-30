import { z } from "zod";
import {
  bool,
  component,
  entry,
  json,
  list,
  opt,
  str,
  strapiFeature,
  strapiLink,
  strapiMedia,
  strapiSeo,
} from "./primitives";

export const siteSettingsSchema = z.looseObject({
  ...entry,
  siteName: str,
  tagline: str,
  logo: opt(strapiMedia),
  phones: json,
  whatsapp: str,
  email: str,
  address: str,
  schedule: str,
  social: json,
  kullkiOnlineUrl: str,
  appStoreUrl: str,
  playStoreUrl: str,
  radioStreamUrl: str,
  cosedeCoverage: str,
  defaultSeo: opt(strapiSeo),
  announcement: opt(z.looseObject({ ...component, text: str, href: str, active: bool })),
});

export const strapiNavItem = z.looseObject({
  ...component,
  label: str,
  href: str,
  description: str,
  icon: str,
  children: list(strapiLink),
  featured: opt(strapiFeature),
});

export const strapiNavColumn = z.looseObject({ ...component, title: str, links: list(strapiLink) });

export const navigationSchema = z.looseObject({
  ...entry,
  main: list(strapiNavItem),
  footerColumns: list(strapiNavColumn),
  legalLinks: list(strapiLink),
});

export const notFoundPageSchema = z.looseObject({
  ...entry,
  title: str,
  text: str,
  links: list(strapiLink),
});

export type StrapiSiteSettings = z.infer<typeof siteSettingsSchema>;
export type StrapiNavItem = z.infer<typeof strapiNavItem>;
export type StrapiNavColumn = z.infer<typeof strapiNavColumn>;
export type StrapiNavigation = z.infer<typeof navigationSchema>;
export type StrapiNotFoundPage = z.infer<typeof notFoundPageSchema>;
