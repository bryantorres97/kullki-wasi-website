import { coord, optionalText, text } from "@/lib/strapi/nullable";
import { toImage } from "@/lib/strapi/media";
import type { StrapiAgency } from "@/lib/strapi/schemas/agency.schema";
import type { Agency } from "@/types/domain/agency";
import { toE164 } from "./site.mapper";

/** "(03) 3731100 ext. 690" → "tel:+59333731100,690": tras la coma, el teléfono marca la extensión. */
export function telHref(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const [number = "", extension] = raw.split(/ext/i);
  const e164 = toE164(number);
  if (!e164) return undefined;
  const digits = extension?.replace(/\D/g, "");
  return `tel:${e164}${digits ? `,${digits}` : ""}`;
}

/**
 * Enlace para "Abrir en Google Maps": el del panel si existe; si no, una búsqueda por
 * coordenadas (exacta) o, en último caso, por dirección y ciudad.
 */
export function mapsHref(agency: {
  googleMapsUrl?: string;
  lat?: number;
  lng?: number;
  address?: string;
  city?: string;
  name: string;
}): string | undefined {
  if (agency.googleMapsUrl) return agency.googleMapsUrl;
  const base = "https://www.google.com/maps/search/?api=1&query=";
  if (agency.lat !== undefined && agency.lng !== undefined)
    return `${base}${agency.lat},${agency.lng}`;
  if (!agency.address) return undefined;
  const query = [agency.name, agency.address, agency.city, "Ecuador"].filter(Boolean).join(", ");
  return `${base}${encodeURIComponent(query)}`;
}

/** `services` es json libre; se aceptan textos sueltos y se ignora el resto. */
function serviceList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((s) => (typeof s === "string" && s.trim() ? [s.trim()] : []));
}

export function mapAgency(raw: StrapiAgency): Agency {
  const name = text(raw.name, "Agencia");
  const lat = coord(raw.lat, 90);
  const lng = coord(raw.lng, 180);
  // Media coordenada no sirve para el mapa: o las dos o ninguna.
  const hasCoords = lat !== undefined && lng !== undefined;
  const base = {
    name,
    address: optionalText(raw.address),
    city: optionalText(raw.city),
    googleMapsUrl: optionalText(raw.googleMapsUrl),
    lat: hasCoords ? lat : undefined,
    lng: hasCoords ? lng : undefined,
  };
  const phone = optionalText(raw.phone);
  const mobilePhone = optionalText(raw.mobilePhone);
  return {
    id: raw.documentId,
    slug: text(raw.slug, raw.documentId),
    type: raw.type ?? "agencia",
    zone: raw.zone ?? undefined,
    region: text(raw.region, "Otras"),
    phone,
    phoneHref: telHref(phone),
    mobilePhone,
    mobileHref: telHref(mobilePhone),
    whatsapp: optionalText(raw.whatsapp)?.replace(/\D/g, "") || undefined,
    email: optionalText(raw.email),
    openingHours: optionalText(raw.openingHours),
    photo: toImage(raw.photo, name),
    services: serviceList(raw.services),
    name,
    address: base.address,
    city: base.city,
    lat: base.lat,
    lng: base.lng,
    mapsHref: mapsHref(base),
  };
}
