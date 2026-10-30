import type { CtaBand, Image, Link, Seo, Stat } from "./shared";

export interface Slide {
  heading: string;
  subheading?: string;
  image: Image;
  imageMobile?: Image;
  links: Link[];
  theme: "light" | "dark";
}

export interface ProductHighlight {
  title: string;
  tagline?: string;
  icon?: string;
  href: string;
  image?: Image;
  /** Cifra destacada ya formateada por el editor ("13,99 %"). */
  figure?: string;
  figureLabel?: string;
}

export interface Promo {
  title: string;
  text?: string;
  image?: Image;
  links: Link[];
  /** ISO. La vigencia se evalúa al renderizar, no al mapear (ver `isPromoActive`). */
  startsAt?: string;
  endsAt?: string;
}

export interface Popup {
  image: Image;
  href?: string;
}

export interface HomePage {
  slides: Slide[];
  slideIntervalMs: number;
  products: ProductHighlight[];
  stats: Stat[];
  promo?: Promo;
  /** Solo presente si está activo y tiene imagen. */
  popup?: Popup;
  showRadio: boolean;
  ctaBand?: CtaBand;
  seo: Seo;
}
