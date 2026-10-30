import type { Image } from "./shared";

export type AgencyType = "matriz" | "agencia" | "cajero" | "corresponsal";

export interface Agency {
  id: string;
  slug: string;
  name: string;
  type: AgencyType;
  /** Provincia: agrupa la lista. */
  region: string;
  city?: string;
  address?: string;
  phone?: string;
  mobilePhone?: string;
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
