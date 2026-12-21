import { describe, expect, it } from "vitest";
import { ECUADOR_MAP } from "@/components/brand/ecuador-map.data";
import type { Agency } from "@/types/domain/agency";
import { coverageMap, insidePolygon, projectOnEcuador } from "./ecuador-map";

const agency = (slug: string, lat: number, lng: number): Agency =>
  ({ id: slug, slug, name: slug, type: "agencia", region: "", lat, lng }) as Agency;

describe("ecuador map", () => {
  it("las ciudades caen dentro del contorno del país", () => {
    const land = ECUADOR_MAP.provinces.map((p) =>
      p.split(" ").map((xy) => xy.split(",").map(Number) as [number, number]),
    );
    for (const [lat, lng] of [
      [-1.2491, -78.6168], // Ambato
      [-0.1807, -78.4678], // Quito
      [-2.1709, -79.9224], // Guayaquil
      [-3.9931, -79.2042], // Loja
      [0.3517, -78.1223], // Ibarra
    ] as const) {
      const p = projectOnEcuador(lat, lng);
      expect(land.some((poly) => insidePolygon([p.x, p.y], poly))).toBe(true);
    }
  });

  it("resalta solo las provincias con agencias y lleva Galápagos a una isla", () => {
    const map = coverageMap([
      agency("ambato", -1.2491, -78.6168),
      agency("santa-cruz", -0.7436, -90.3134),
    ]);
    expect(map.provinces.filter((p) => p.covered)).toHaveLength(1);
    expect(map.islands.filter((p) => p.covered)).toHaveLength(1);
    expect(map.pins).toHaveLength(2);
  });

  it("una agencia sin coordenadas no pinta pin", () => {
    expect(coverageMap([{ ...agency("x", 0, 0), lat: undefined, lng: undefined }]).pins).toEqual(
      [],
    );
  });
});
