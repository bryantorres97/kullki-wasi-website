import { num, optionalText } from "@/lib/strapi/nullable";
import { toImage } from "@/lib/strapi/media";
import type {
  StrapiHomePage,
  StrapiProductHighlight,
  StrapiPromo,
  StrapiSlide,
} from "@/lib/strapi/schemas/home-page.schema";
import type { HomePage, ProductHighlight, Promo, Slide } from "@/types/domain/home";
import { compact, liveHref, mapCtaBand, mapLinks, mapSeo, mapStat } from "./shared.mapper";

/** Por debajo de esto el carrusel cambia antes de que se pueda leer el titular. */
const MIN_SLIDE_INTERVAL_MS = 4000;
const DEFAULT_SLIDE_INTERVAL_MS = 7000;

/** Una diapositiva sin imagen dejaría el hero en blanco: se descarta. */
export function mapSlide(raw: StrapiSlide): Slide | null {
  const heading = optionalText(raw.heading);
  const image = toImage(raw.image, heading ?? "");
  if (!heading || !image) return null;
  return {
    heading,
    subheading: optionalText(raw.subheading),
    image,
    imageMobile: toImage(raw.imageMobile, heading),
    links: mapLinks(raw.links),
    theme: raw.theme ?? "dark",
  };
}

export function mapProductHighlight(raw: StrapiProductHighlight): ProductHighlight | null {
  const title = optionalText(raw.title);
  const href = liveHref(raw.href);
  if (!title || !href) return null;
  return {
    title,
    tagline: optionalText(raw.tagline),
    icon: optionalText(raw.icon),
    href,
    image: toImage(raw.media, title),
    figure: optionalText(raw.figure),
    figureLabel: optionalText(raw.figureLabel),
  };
}

export function mapPromo(raw: StrapiPromo | null | undefined): Promo | undefined {
  const title = optionalText(raw?.title);
  if (!raw || !title) return undefined;
  return {
    title,
    text: optionalText(raw.text),
    image: toImage(raw.media, title),
    links: mapLinks(raw.links),
    startsAt: optionalText(raw.startsAt),
    endsAt: optionalText(raw.endsAt),
  };
}

/** Vigencia de una promo en un instante dado. Sin fechas, siempre vigente. */
export function isPromoActive(promo: Promo, now: Date): boolean {
  const t = now.getTime();
  if (promo.startsAt && t < Date.parse(promo.startsAt)) return false;
  if (promo.endsAt && t > Date.parse(promo.endsAt)) return false;
  return true;
}

export function mapHomePage(raw: StrapiHomePage): HomePage {
  const popupImage = raw.popupActive ? toImage(raw.popup) : undefined;
  return {
    slides: compact(raw.slides, mapSlide),
    slideIntervalMs: Math.max(
      MIN_SLIDE_INTERVAL_MS,
      num(raw.slideIntervalMs, DEFAULT_SLIDE_INTERVAL_MS),
    ),
    products: compact(raw.products, mapProductHighlight),
    stats: compact(raw.stats, mapStat),
    promo: mapPromo(raw.promo),
    popup: popupImage ? { image: popupImage, href: liveHref(raw.popupHref) } : undefined,
    showRadio: raw.showRadio ?? false,
    ctaBand: mapCtaBand(raw.ctaBand),
    seo: mapSeo(raw.seo),
  };
}
