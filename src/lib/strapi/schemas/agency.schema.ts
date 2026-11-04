import { z } from "zod";
import { bool, entry, int, json, opt, str, strapiMedia } from "./primitives";

export const agencyTypes = ["matriz", "agencia", "cajero", "corresponsal"] as const;
export const agencyZones = ["sierra", "costa", "oriente", "galapagos"] as const;

/**
 * `lat`/`lng` son `float` en Strapi, pero se aceptan también como texto: la estructura
 * heredada los guardaba así y un editor puede pegar "-1.2417" en una importación.
 */
const coordinate = opt(z.union([z.number(), z.string()]));

export const agencySchema = z.looseObject({
  ...entry,
  name: str,
  slug: str,
  type: opt(z.enum(agencyTypes)),
  zone: opt(z.enum(agencyZones)),
  region: str,
  city: str,
  address: str,
  phone: str,
  mobilePhone: str,
  whatsapp: str,
  email: str,
  openingHours: str,
  lat: coordinate,
  lng: coordinate,
  googleMapsUrl: str,
  photo: opt(strapiMedia),
  services: json,
  active: bool,
  order: int,
});

export type StrapiAgency = z.infer<typeof agencySchema>;
