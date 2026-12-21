import { ECUADOR_MAP } from "@/components/brand/ecuador-map.data";
import { isOffshore } from "@/lib/agencies";
import type { Agency } from "@/types/domain/agency";

type Point = readonly [number, number];

/** Extremos del Ecuador continental: equivalen a `ECUADOR_MAP.mainlandBox`. */
const MAINLAND_GEO = { west: -81.01, east: -75.19, north: 1.45, south: -5.01 };
/** Islas principales de Galápagos, para situar un punto dentro del recuadro (no a escala). */
const GALAPAGOS_GEO = { west: -91.65, east: -89.25, north: 0.2, south: -1.4 };

const parse = (points: string): Point[] =>
  points.split(" ").map((pair) => pair.split(",").map(Number) as unknown as Point);

const PROVINCES = ECUADOR_MAP.provinces.map(parse);
const ISLANDS = ECUADOR_MAP.islands.map(parse);

/** Par de puntos dentro de un polígono (regla par-impar). */
export function insidePolygon([x, y]: Point, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i]!;
    const [xj, yj] = polygon[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const centroid = (polygon: readonly Point[]): Point => {
  const n = polygon.length;
  return [polygon.reduce((s, p) => s + p[0], 0) / n, polygon.reduce((s, p) => s + p[1], 0) / n];
};

function linear(box: readonly number[], geo: typeof MAINLAND_GEO, lat: number, lng: number): Point {
  const [x0, y0, x1, y1] = box as [number, number, number, number];
  return [
    x0 + ((lng - geo.west) / (geo.east - geo.west)) * (x1 - x0),
    y0 + ((geo.north - lat) / (geo.north - geo.south)) * (y1 - y0),
  ];
}

/**
 * Lugar de una coordenada en el mapa. En Galápagos el recuadro no está a escala: el punto se
 * lleva a la isla más cercana para que no caiga en el mar.
 */
export function projectOnEcuador(lat: number, lng: number): { x: number; y: number } {
  const round = ([x, y]: Point) => ({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 });
  if (!isOffshore({ lat, lng }))
    return round(linear(ECUADOR_MAP.mainlandBox, MAINLAND_GEO, lat, lng));
  const p = linear(ECUADOR_MAP.offshoreBox, GALAPAGOS_GEO, lat, lng);
  if (ISLANDS.some((island) => insidePolygon(p, island))) return round(p);
  const nearest = ISLANDS.map(centroid).sort(
    (a, b) => Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]),
  )[0];
  return round(nearest ?? p);
}

export interface CoverageMap {
  width: number;
  height: number;
  /** Polígonos (atributo `points`) con `covered` si alguna agencia cae dentro. */
  provinces: { points: string; covered: boolean }[];
  islands: { points: string; covered: boolean }[];
  pins: { agency: Agency; x: number; y: number }[];
}

/** Provincias resaltadas por las agencias que de verdad tienen dentro, y un pin por agencia. */
export function coverageMap(agencies: readonly Agency[]): CoverageMap {
  const pins = agencies
    .filter((a) => a.lat !== undefined && a.lng !== undefined)
    .map((agency) => ({ agency, ...projectOnEcuador(agency.lat!, agency.lng!) }));
  const has = (polygon: readonly Point[]) => pins.some((p) => insidePolygon([p.x, p.y], polygon));
  return {
    width: ECUADOR_MAP.width,
    height: ECUADOR_MAP.height,
    provinces: ECUADOR_MAP.provinces.map((points, i) => ({ points, covered: has(PROVINCES[i]!) })),
    islands: ECUADOR_MAP.islands.map((points, i) => ({ points, covered: has(ISLANDS[i]!) })),
    pins,
  };
}
