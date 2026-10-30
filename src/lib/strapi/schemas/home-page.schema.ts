import { z } from "zod";
import {
  bool,
  component,
  date,
  entry,
  int,
  list,
  opt,
  str,
  strapiCtaBand,
  strapiLink,
  strapiMedia,
  strapiSeo,
  strapiStat,
} from "./primitives";

export const strapiSlide = z.looseObject({
  ...component,
  heading: str,
  subheading: str,
  image: opt(strapiMedia),
  imageMobile: opt(strapiMedia),
  links: list(strapiLink),
  theme: opt(z.enum(["light", "dark"])),
});

export const strapiProductHighlight = z.looseObject({
  ...component,
  title: str,
  tagline: str,
  icon: str,
  href: str,
  media: opt(strapiMedia),
  figure: str,
  figureLabel: str,
});

export const strapiPromo = z.looseObject({
  ...component,
  title: str,
  text: str,
  media: opt(strapiMedia),
  links: list(strapiLink),
  startsAt: date,
  endsAt: date,
});

export const homePageSchema = z.looseObject({
  ...entry,
  slides: list(strapiSlide),
  slideIntervalMs: int,
  products: list(strapiProductHighlight),
  stats: list(strapiStat),
  promo: opt(strapiPromo),
  popup: opt(strapiMedia),
  popupActive: bool,
  popupHref: str,
  showRadio: bool,
  ctaBand: opt(strapiCtaBand),
  seo: opt(strapiSeo),
});

export type StrapiSlide = z.infer<typeof strapiSlide>;
export type StrapiProductHighlight = z.infer<typeof strapiProductHighlight>;
export type StrapiPromo = z.infer<typeof strapiPromo>;
export type StrapiHomePage = z.infer<typeof homePageSchema>;
