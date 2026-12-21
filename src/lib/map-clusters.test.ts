import { describe, expect, it } from "vitest";
import { clusterPoints } from "./map-clusters";

const at = (x: number, y: number) => ({ x, y });

describe("clusterPoints", () => {
  it("agrupa los puntos cercanos y deja solos los lejanos", () => {
    const points = [at(0, 0), at(10, 10), at(200, 0), at(30, 0)];
    expect(clusterPoints(points, (p) => p, 40)).toEqual([
      [at(0, 0), at(10, 10), at(30, 0)],
      [at(200, 0)],
    ]);
  });

  it("con radio 0 cada punto va solo", () => {
    expect(clusterPoints([at(0, 0), at(0, 0)], (p) => p, 0)).toHaveLength(2);
  });

  it("sin puntos no hay grupos", () => {
    expect(clusterPoints([], (p: { x: number; y: number }) => p, 40)).toEqual([]);
  });
});
