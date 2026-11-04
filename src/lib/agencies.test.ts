import { describe, expect, it } from "vitest";
import type { Agency } from "@/types/domain/agency";
import {
  distanceKm,
  filterAgencies,
  formatDistance,
  groupByProvince,
  isOffshore,
  provincesOf,
  sortByDistance,
  zonesOf,
} from "./agencies";

const agency = (over: Partial<Agency>): Agency => ({
  id: over.slug ?? "a",
  slug: "a",
  name: "Agencia",
  type: "agencia",
  region: "Tungurahua",
  services: [],
  ...over,
});

const AMBATO = agency({
  slug: "ambato",
  name: "Ambato Matriz",
  zone: "sierra",
  city: "Ambato",
  address: "Juan B. Vela",
  lat: -1.2423,
  lng: -78.6267,
});
const QUITO = agency({
  slug: "quito",
  name: "Quito Calderón",
  zone: "sierra",
  region: "Pichincha",
  city: "Quito",
  lat: -0.1006,
  lng: -78.424,
});
const DURAN = agency({
  slug: "duran",
  name: "Agencia Durán",
  zone: "costa",
  region: "Guayas",
  lat: -2.169,
  lng: -79.854,
});
const NO_COORDS = agency({ slug: "sin", name: "Sin mapa", zone: "oriente", region: "Napo" });
const ALL = [QUITO, AMBATO, DURAN, NO_COORDS];

describe("filtros de agencias", () => {
  it("combina región, provincia y búsqueda", () => {
    expect(filterAgencies(ALL, { zone: "sierra" })).toEqual([QUITO, AMBATO]);
    expect(filterAgencies(ALL, { zone: "sierra", province: "Pichincha" })).toEqual([QUITO]);
    expect(filterAgencies(ALL, { zone: "costa", province: "Pichincha" })).toEqual([]);
    expect(filterAgencies(ALL, {})).toEqual(ALL);
  });

  it("busca sin tildes en nombre, dirección, ciudad y provincia", () => {
    expect(filterAgencies(ALL, { query: "calderon" })).toEqual([QUITO]);
    expect(filterAgencies(ALL, { query: "DURÁN" })).toEqual([DURAN]);
    expect(filterAgencies(ALL, { query: "vela" })).toEqual([AMBATO]);
    expect(filterAgencies(ALL, { query: "guayas" })).toEqual([DURAN]);
  });

  it("solo ofrece regiones y provincias con agencias", () => {
    expect(zonesOf([DURAN, AMBATO])).toEqual(["sierra", "costa"]);
    expect(provincesOf(ALL)).toEqual(["Guayas", "Napo", "Pichincha", "Tungurahua"]);
  });

  it("agrupa por provincia con orden alfabético", () => {
    expect(groupByProvince([AMBATO, QUITO, DURAN])).toEqual([
      { province: "Guayas", agencies: [DURAN] },
      { province: "Pichincha", agencies: [QUITO] },
      { province: "Tungurahua", agencies: [AMBATO] },
    ]);
  });
});

describe("cercanía", () => {
  it("calcula la distancia en línea recta", () => {
    // Ambato–Quito: unos 130 km.
    const km = distanceKm(
      { lat: AMBATO.lat!, lng: AMBATO.lng! },
      { lat: QUITO.lat!, lng: QUITO.lng! },
    );
    expect(km).toBeGreaterThan(120);
    expect(km).toBeLessThan(140);
  });

  it("ordena por cercanía y deja al final las agencias sin coordenadas", () => {
    const sorted = sortByDistance([NO_COORDS, QUITO, DURAN, AMBATO], { lat: -1.25, lng: -78.62 });
    expect(sorted.map((s) => s.agency.slug)).toEqual(["ambato", "quito", "duran", "sin"]);
    expect(sorted[3]!.km).toBeUndefined();
  });

  it("da formato a la distancia", () => {
    expect(formatDistance(0.85)).toBe("850 m");
    expect(formatDistance(12.4)).toBe("12 km");
  });

  it("reconoce Galápagos frente al continente", () => {
    expect(isOffshore({ lat: -0.74, lng: -90.32 })).toBe(true);
    expect(isOffshore({ lat: -2.19, lng: -79.89 })).toBe(false);
  });
});
