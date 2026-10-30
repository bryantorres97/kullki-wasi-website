import type { Feature, Image, Link, Seo } from "./shared";

export interface Phone {
  label?: string;
  /** Para mostrar: "(03) 282-1090". */
  number: string;
  /** Para `tel:`: "+59332821090". */
  e164: string;
}

export type SocialNetwork = "facebook" | "instagram" | "tiktok" | "x" | "youtube" | "whatsapp";

export interface SocialLink {
  network: SocialNetwork;
  url: string;
}

export interface Announcement {
  text: string;
  href?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline?: string;
  logo?: Image;
  phones: Phone[];
  /** Solo dígitos, con código de país, para `wa.me`. Sin él no se muestra el botón flotante. */
  whatsapp?: string;
  email?: string;
  address?: string;
  schedule?: string;
  social: SocialLink[];
  kullkiOnlineUrl?: string;
  appStoreUrl?: string;
  playStoreUrl?: string;
  radioStreamUrl?: string;
  cosedeCoverage?: string;
  defaultSeo: Seo;
  /** Solo presente si está activo. */
  announcement?: Announcement;
}

export interface NavItem {
  label: string;
  href?: string;
  description?: string;
  icon?: string;
  children: Link[];
  featured?: Feature;
}

export interface NavColumn {
  title: string;
  links: Link[];
}

export interface Navigation {
  main: NavItem[];
  footerColumns: NavColumn[];
  legalLinks: Link[];
}

export interface NotFoundPage {
  title: string;
  text?: string;
  links: Link[];
}
