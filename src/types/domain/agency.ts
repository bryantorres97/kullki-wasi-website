import type { Image } from "./shared";

export type AgencyType = "matriz" | "agencia" | "cajero" | "corresponsal";
export type AgencyZone = "sierra" | "costa" | "oriente" | "galapagos";

export interface Agency {
  id: string;
  slug: string;
  name: string;
  type: AgencyType;
  /** Región natural: primer filtro de la lista. */
  zone?: AgencyZone;
  /** Provincia: agrupa la lista. */
  region: string;
  city?: string;
  address?: string;
  phone?: string;
  /** `tel:` del teléfono, con la extensión si la tiene. */
  phoneHref?: string;
  mobilePhone?: string;
  mobileHref?: string;
  whatsapp?: string;
  email?: string;
  openingHours?: string;
  /** Ausentes si la agencia no tiene coordenadas cargadas: no se dibuja en el mapa. */
  lat?: number;
  lng?: number;
  /** `googleMapsUrl` del panel o, si falta, una búsqueda por coordenadas o dirección. */
  mapsHref?: string;
  photo?: Image;
  services: string[];
}
