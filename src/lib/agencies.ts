import { normalize } from "@/lib/utils/normalize";
import type { Agency, AgencyType, AgencyZone } from "@/types/domain/agency";

/** Lógica pura del buscador de agencias: los componentes solo pintan. */

export const ZONE_LABELS: Record<AgencyZone, string> = {
  sierra: "Sierra",
  costa: "Costa",
  oriente: "Oriente",
  galapagos: "Galápagos",
};

export const TYPE_LABELS: Record<AgencyType, string> = {
  matriz: "Matriz",
  agencia: "Agencia",
  cajero: "Cajero",
  corresponsal: "Corresponsal",
};

const ZONES = Object.keys(ZONE_LABELS) as AgencyZone[];

/** Regiones con al menos una agencia, en el orden de `ZONE_LABELS`. */
export const zonesOf = (agencies: readonly Agency[]): AgencyZone[] =>
  ZONES.filter((zone) => agencies.some((agency) => agency.zone === zone));

/** Provincias presentes, en orden alfabético. */
export function provincesOf(agencies: readonly Agency[]): string[] {
  return [...new Set(agencies.map((agency) => agency.region))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
}

export interface AgencyFilter {
  zone?: AgencyZone;
  province?: string;
  query?: string;
}

/** La búsqueda ignora tildes y mira nombre, dirección, ciudad y provincia. */
export function filterAgencies(
  agencies: readonly Agency[],
  { zone, province, query }: AgencyFilter,
): Agency[] {
  const needle = normalize(query ?? "");
  return agencies.filter(
    (agency) =>
      (!zone || agency.zone === zone) &&
      (!province || agency.region === province) &&
      (!needle ||
        normalize([agency.name, agency.address, agency.city, agency.region].join(" ")).includes(
          needle,
        )),
  );
}

export interface AgencyGroup {
  province: string;
  agencies: Agency[];
}

/** Agrupa por provincia, en orden alfabético, conservando el orden dentro de cada una. */
export function groupByProvince(agencies: readonly Agency[]): AgencyGroup[] {
  return provincesOf(agencies).map((province) => ({
    province,
    agencies: agencies.filter((agency) => agency.region === province),
  }));
}

export interface Coordinates {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** Distancia en línea recta (Haversine). */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = radians(b.lat - a.lat);
  const dLng = radians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** De la más cercana a la más lejana; las agencias sin coordenadas van al final. */
export function sortByDistance(
  agencies: readonly Agency[],
  origin: Coordinates,
): { agency: Agency; km?: number }[] {
  return agencies
    .map((agency) => ({
      agency,
      km:
        agency.lat !== undefined && agency.lng !== undefined
          ? distanceKm(origin, { lat: agency.lat, lng: agency.lng })
          : undefined,
    }))
    .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
}

/** «850 m», «12 km». */
export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${Math.round(km)} km`;
}

/** Más al oeste de esto solo está Galápagos: encuadrarlo junto al continente lo encoge todo. */
const MAINLAND_WEST_LIMIT = -85;

export const isOffshore = (point: Coordinates) => point.lng < MAINLAND_WEST_LIMIT;
