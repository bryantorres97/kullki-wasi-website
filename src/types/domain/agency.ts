export interface Agency {
  id: string;
  name: string;
  address?: string;
  mobilePhone?: string;
  phone?: string;
  googleMapsUrl?: string;
  region?: string;
  openingHours?: string;
  /** Ausentes si la agencia no tiene coordenadas cargadas: no se dibuja en el mapa. */
  lat?: number;
  lng?: number;
}
