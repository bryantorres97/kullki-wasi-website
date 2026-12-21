import { z } from "zod";
import { EMAIL, LEGAL_NAME, PHONES, RADIO_STREAM_URL, SLOGAN, SOCIAL } from "@/config/institution";
import { optionalText, text } from "@/lib/strapi/nullable";
import { toImage } from "@/lib/strapi/media";
import type {
  StrapiNavColumn,
  StrapiNavigation,
  StrapiNavItem,
  StrapiNotFoundPage,
  StrapiSiteSettings,
} from "@/lib/strapi/schemas/site.schema";
import type {
  NavColumn,
  Navigation,
  NavItem,
  NotFoundPage,
  Phone,
  SiteSettings,
  SocialLink,
  SocialNetwork,
} from "@/types/domain/site";
import { publishedText } from "@/lib/legal";
import { compact, liveHref, mapFeature, mapLinks, mapSeo } from "./shared.mapper";

const NETWORKS: readonly SocialNetwork[] = [
  "facebook",
  "instagram",
  "tiktok",
  "x",
  "youtube",
  "whatsapp",
];

const phoneJson = z.array(
  z.looseObject({
    label: z.string().nullish(),
    number: z.string().nullish(),
    e164: z.string().nullish(),
  }),
);

/** "+593 3 282-1090" o "(03) 282-1090" → "+59332821090". Ecuador por defecto. */
export function toE164(raw: string): string | undefined {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits.length > 8 ? digits : undefined;
  const local = digits.replace(/^0/, "");
  return local.length >= 8 ? `+593${local}` : undefined;
}

/** `phones` es un campo json; una entrada ilegible se descarta, no rompe el pie. */
export function mapPhones(raw: unknown): Phone[] {
  const parsed = phoneJson.safeParse(raw);
  if (!parsed.success) return [];
  return parsed.data.flatMap((p) => {
    const number = optionalText(p.number);
    const e164 = optionalText(p.e164) ?? (number ? toE164(number) : undefined);
    return number && e164 ? [{ label: optionalText(p.label), number, e164 }] : [];
  });
}

/** `social` es `{ red: url }`. Se ignoran redes desconocidas y URLs que no son http(s). */
export function mapSocial(raw: unknown): SocialLink[] {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
  const record = raw as Record<string, unknown>;
  return NETWORKS.flatMap((network) => {
    const url = record[network];
    return typeof url === "string" && /^https?:\/\//.test(url.trim())
      ? [{ network, url: url.trim() }]
      : [];
  });
}

const FALLBACK_PHONES: Phone[] = [
  { label: "Matriz", number: PHONES.main, e164: PHONES.mainE164 },
  { label: "Celular", number: PHONES.mobile, e164: PHONES.mobileE164 },
];
const FALLBACK_SOCIAL: SocialLink[] = Object.entries(SOCIAL).map(([network, url]) => ({
  network: network as SocialNetwork,
  url,
}));

/**
 * Los datos de contacto tienen reserva en `config/institution.ts`: un `site-settings`
 * a medio llenar no puede dejar el pie de página sin teléfono.
 */
export function mapSiteSettings(raw: StrapiSiteSettings): SiteSettings {
  const phones = mapPhones(raw.phones);
  const social = mapSocial(raw.social);
  const siteName = text(raw.siteName, LEGAL_NAME);
  const announcementText = optionalText(raw.announcement?.text);
  return {
    siteName,
    tagline: optionalText(raw.tagline) ?? SLOGAN,
    logo: toImage(raw.logo, siteName),
    phones: phones.length ? phones : FALLBACK_PHONES,
    whatsapp: optionalText(raw.whatsapp)?.replace(/\D/g, "") || undefined,
    email: optionalText(raw.email) ?? EMAIL,
    address: optionalText(raw.address),
    schedule: publishedText(optionalText(raw.schedule)),
    social: social.length ? social : FALLBACK_SOCIAL,
    kullkiOnlineUrl: optionalText(raw.kullkiOnlineUrl),
    appStoreUrl: optionalText(raw.appStoreUrl),
    playStoreUrl: optionalText(raw.playStoreUrl),
    radioStreamUrl: optionalText(raw.radioStreamUrl) ?? RADIO_STREAM_URL,
    cosedeCoverage: optionalText(raw.cosedeCoverage),
    defaultSeo: mapSeo(raw.defaultSeo),
    announcement:
      raw.announcement?.active && announcementText
        ? { text: announcementText, href: liveHref(raw.announcement.href) }
        : undefined,
  };
}

export function mapNavItem(raw: StrapiNavItem): NavItem | null {
  const label = optionalText(raw.label);
  const href = liveHref(raw.href);
  const children = mapLinks(raw.children);
  // Un ítem sin destino ni hijos no lleva a ninguna parte.
  if (!label || (!href && children.length === 0)) return null;
  return {
    label,
    href,
    description: optionalText(raw.description),
    icon: optionalText(raw.icon),
    children,
    featured: mapFeature(raw.featured) ?? undefined,
  };
}

export function mapNavColumn(raw: StrapiNavColumn): NavColumn | null {
  const title = optionalText(raw.title);
  const links = mapLinks(raw.links);
  return title && links.length ? { title, links } : null;
}

export function mapNavigation(raw: StrapiNavigation): Navigation {
  return {
    main: compact(raw.main, mapNavItem),
    footerColumns: compact(raw.footerColumns, mapNavColumn),
    legalLinks: mapLinks(raw.legalLinks),
  };
}

export function mapNotFoundPage(raw: StrapiNotFoundPage): NotFoundPage {
  return {
    title: text(raw.title, "No encontramos esta página"),
    text: optionalText(raw.text),
    links: mapLinks(raw.links),
  };
}
