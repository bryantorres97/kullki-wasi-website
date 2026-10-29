import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import {
  creditAmountRange,
  creditMaxTermMonths,
  creditProductById,
  creditRateRange,
  investmentDayBandLabel,
  investmentMinCapital,
  investmentMinDays,
  investmentRateRange,
  investmentRateRangeForDayBand,
} from "./rates-config";
import { RATES_FIXTURE } from "./__fixtures__/rates.fixture";

const { credit, investment } = RATES_FIXTURE;
const SRC = join(process.cwd(), "src");

describe("estructura del fixture de tasas", () => {
  it("la matriz de inversión es bandas de capital × bandas de días", () => {
    expect(investment.rateMatrix).toHaveLength(investment.capitalFrom.length);
    for (const row of investment.rateMatrix) {
      expect(row).toHaveLength(investment.daysFrom.length);
    }
  });

  it("las cotas de banda son estrictamente ascendentes", () => {
    for (const bandas of [investment.capitalFrom, investment.daysFrom]) {
      for (let i = 1; i < bandas.length; i++) {
        expect(bandas[i]).toBeGreaterThan(bandas[i - 1]!);
      }
    }
  });

  it("todas las tasas son positivas y plausibles", () => {
    for (const tasa of investment.rateMatrix.flat()) {
      expect(tasa).toBeGreaterThan(0);
      expect(tasa).toBeLessThan(30);
    }
    for (const p of credit.products) {
      expect(p.annualRate).toBeGreaterThan(0);
      expect(p.annualRate).toBeLessThan(40);
    }
  });

  it("los productos de crédito tienen ids únicos y rangos coherentes", () => {
    const ids = credit.products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const p of credit.products) {
      expect(p.minAmount).toBeLessThan(p.maxAmount);
      expect(p.maxTermMonths).toBeGreaterThanOrEqual(credit.minTermMonths);
      expect(creditProductById(credit, p.id)).toBe(p);
    }
    expect(creditProductById(credit, "no-existe")).toBeUndefined();
  });

  it("effectiveFrom es una fecha ISO válida y no futura", () => {
    expect(RATES_FIXTURE.effectiveFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const fecha = new Date(`${RATES_FIXTURE.effectiveFrom}T00:00:00Z`);
    expect(Number.isNaN(fecha.getTime())).toBe(false);
    expect(fecha.getTime()).toBeLessThanOrEqual(Date.now());
  });

  it("el IRF es coherente", () => {
    expect(investment.irf.rate).toBeGreaterThan(0);
    expect(investment.irf.rate).toBeLessThan(1);
    expect(investment.irf.exemptFromDays).toBeGreaterThan(investmentMinDays(investment));
  });
});

describe("derivados", () => {
  it("los de crédito se calculan desde los productos", () => {
    expect(creditRateRange(credit)).toEqual({ min: 15.5, max: 18.49 });
    expect(creditAmountRange(credit)).toEqual({ min: 300, max: 100_000 });
    expect(creditMaxTermMonths(credit)).toBe(60);
  });

  it("los de inversión se calculan desde la matriz", () => {
    expect(investmentRateRange(investment)).toEqual({ min: 3, max: 7.25 });
    expect(investmentMinCapital(investment)).toBe(300);
    expect(investmentMinDays(investment)).toBe(31);
  });

  it("cambian si cambia la configuración: no están hardcodeados", () => {
    const otra = {
      ...credit,
      products: credit.products.map((p) => ({ ...p, annualRate: p.annualRate + 1 })),
    };
    expect(creditRateRange(otra)).toEqual({ min: 16.5, max: 19.49 });
  });

  it("una matriz vacía no inventa mínimos", () => {
    const vacia = { capitalFrom: [], daysFrom: [], rateMatrix: [] };
    expect(investmentMinCapital(vacia)).toBe(Number.POSITIVE_INFINITY);
    expect(investmentMinDays(vacia)).toBe(Number.POSITIVE_INFINITY);
  });
});

describe("helpers de presentación", () => {
  it("cada banda de días produce una etiqueta y un rango válidos", () => {
    investment.daysFrom.forEach((_, i) => {
      expect(investmentDayBandLabel(investment, i)).toMatch(/días/);

      const range = investmentRateRangeForDayBand(investment, i);
      expect(range.min).toBeLessThanOrEqual(range.max);
      expect(range.min).toBeGreaterThan(0);
    });
  });

  it("la última banda es abierta y las intermedias cerradas", () => {
    expect(investmentDayBandLabel(investment, investment.daysFrom.length - 1)).toBe("361+ días");
    expect(investmentDayBandLabel(investment, 0)).toBe("31 – 60 días");
    expect(investmentDayBandLabel(investment, 99)).toBe("");
  });
});

/** Recorre recursivamente los .tsx de un directorio (vacío si aún no existe). */
function tsxFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...tsxFiles(full));
    else if (entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

describe("anti-regresión: no hardcodear cifras financieras en JSX", () => {
  /**
   * Las tasas llegan de Strapi. Una página o componente que escriba "15.50%" a mano vuelve
   * a abrir la puerta a que el copy y el simulador discrepen, que es el bug que originó
   * todo esto. Se ignoran comentarios (donde sí se documentan valores a propósito).
   */
  const archivos = [...tsxFiles(join(SRC, "app")), ...tsxFiles(join(SRC, "components"))];

  for (const archivo of archivos) {
    const nombre = relative(SRC, archivo).replace(/\\/g, "/");

    it(`${nombre}: sin porcentajes literales fuera de comentarios`, () => {
      const lineas = readFileSync(archivo, "utf8").split("\n");
      const ofensas: string[] = [];

      lineas.forEach((linea, i) => {
        const limpia = linea.trim();
        if (
          limpia.startsWith("//") ||
          limpia.startsWith("*") ||
          limpia.startsWith("/*") ||
          limpia.startsWith("{/*")
        ) {
          return;
        }
        // Un decimal seguido de % — p.ej. "9.50%", "10,5 %".
        const match = limpia.match(/\d+[.,]\d+\s*%/);
        if (match) ofensas.push(`  línea ${i + 1}: ${match[0]}  →  ${limpia.slice(0, 90)}`);
      });

      expect(
        ofensas,
        `Tasas hardcodeadas. Léelas del RatesConfig que entrega Strapi:\n${ofensas.join("\n")}`,
      ).toEqual([]);
    });
  }
});
