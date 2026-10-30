import { describe, expect, it } from "vitest";
import {
  amountStep,
  initialAmount,
  months,
  simulatorHref,
} from "@/components/sections/home/mini-credit-simulator";
import { MEMBERS } from "@/config/institution";
import { RATES_FIXTURE } from "@/lib/finance/__fixtures__/rates.fixture";
import type { Agency } from "@/types/domain/agency";
import {
  cheapestCredit,
  countByProvince,
  fitProjection,
  isBranch,
  splitFigure,
  trustFigures,
} from "./home";

const agency = (over: Partial<Agency>): Agency => ({
  id: "1",
  slug: "a",
  name: "A",
  type: "agencia",
  region: "Tungurahua",
  services: [],
  ...over,
});

describe("splitFigure", () => {
  it("separa cifra y unidad", () => {
    expect(splitFigure("13,99 %")).toEqual({ value: "13,99", suffix: "%" });
    expect(splitFigure("50.000 USD")).toEqual({ value: "50.000", suffix: "USD" });
  });
  it("deja intacto lo que no es cifra", () => {
    expect(splitFigure("Sin garante")).toEqual({ value: "Sin garante" });
  });
});

describe("trustFigures", () => {
  it("los valores salen del código, no del CMS", () => {
    const figures = trustFigures({
      years: 23,
      agencies: 5,
      stats: [{ label: "socios activos", value: "999.999", icon: "heart" }],
    });
    const members = figures.find((f) => f.key === "members")!;
    expect(members.value).toBe(`${MEMBERS.toLocaleString("es-EC")}+`);
    // El CMS sí cambia etiqueta e icono.
    expect(members.label).toBe("socios activos");
    expect(members.icon).toBe("heart");
    expect(figures.find((f) => f.key === "years")!.value).toBe("23");
    expect(figures.find((f) => f.key === "agencies")!.value).toBe("5");
  });
});

describe("agencias", () => {
  it("isBranch excluye cajeros y corresponsales", () => {
    expect(isBranch(agency({ type: "matriz" }))).toBe(true);
    expect(isBranch(agency({ type: "cajero" }))).toBe(false);
  });

  it("countByProvince ordena por conteo y luego por nombre", () => {
    const list = [
      agency({ region: "Cotopaxi" }),
      agency({ region: "Tungurahua" }),
      agency({ region: "Tungurahua" }),
      agency({ region: "Chimborazo" }),
    ];
    expect(countByProvince(list)).toEqual([
      { region: "Tungurahua", count: 2 },
      { region: "Chimborazo", count: 1 },
      { region: "Cotopaxi", count: 1 },
    ]);
  });

  it("fitProjection mantiene los puntos dentro del lienzo y el norte arriba", () => {
    const project = fitProjection(
      [
        { lat: -0.25, lng: -78.52 },
        { lat: -1.67, lng: -78.65 },
      ],
      400,
      480,
      60,
    );
    const quito = project(-0.25, -78.52);
    const riobamba = project(-1.67, -78.65);
    expect(quito.y).toBeLessThan(riobamba.y);
    for (const p of [quito, riobamba]) {
      expect(p.x).toBeGreaterThanOrEqual(60);
      expect(p.x).toBeLessThanOrEqual(340);
      expect(p.y).toBeGreaterThanOrEqual(60);
      expect(p.y).toBeLessThanOrEqual(420);
    }
  });

  it("fitProjection con un solo punto lo centra", () => {
    expect(fitProjection([{ lat: -1, lng: -78 }], 400, 400, 50)(-1, -78)).toEqual({
      x: 200,
      y: 200,
    });
  });
});

describe("mini-simulador", () => {
  const credit = cheapestCredit(RATES_FIXTURE)!;

  it("cheapestCredit elige la tasa más baja", () => {
    const min = Math.min(...RATES_FIXTURE.credit.products.map((p) => p.annualRate));
    expect(credit.annualRate).toBe(min);
  });

  it("el monto inicial cae en el rango y en el paso", () => {
    const amount = initialAmount(credit);
    expect(amount).toBeGreaterThanOrEqual(credit.minAmount);
    expect(amount).toBeLessThanOrEqual(credit.maxAmount);
    expect(amount % amountStep(credit)).toBe(0);
  });

  it("enlaza al simulador con producto, monto y plazo", () => {
    expect(simulatorHref(credit, 5000, 24)).toBe(
      `/simuladores?producto=${credit.slug}&monto=5000&plazo=24`,
    );
  });

  it("singular de mes", () => {
    expect(months(1)).toBe("1 mes");
    expect(months(36)).toBe("36 meses");
  });
});
