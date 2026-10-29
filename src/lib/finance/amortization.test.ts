import { describe, it, expect } from "vitest";
import {
  simulateCredit as simulate,
  type AmortizationInput,
  type AmortizationResult,
} from "./amortization";
import { RATES_FIXTURE } from "./__fixtures__/rates.fixture";
import legacySnapshot from "./__fixtures__/legacy-api-snapshot.json";

const CREDIT = RATES_FIXTURE.credit;
const CREDIT_PRODUCTS = CREDIT.products;
const MIN_TERM_MONTHS = CREDIT.minTermMonths;
const simulateCredit = (input: AmortizationInput) => simulate(input, CREDIT);

/** Desenvuelve un resultado exitoso, o falla el test con el mensaje de error. */
function ok(result: ReturnType<typeof simulateCredit>): AmortizationResult {
  if (!result.ok) throw new Error(`Se esperaba éxito, se obtuvo: ${result.error}`);
  return result.value;
}

const CENT = 0.01;

describe("simulateCredit — invariantes", () => {
  // Se cubren los 4 productos × 2 sistemas de amortización con un monto válido para cada uno.
  const cases = CREDIT_PRODUCTS.flatMap((p) =>
    ["1", "2"].map((amortizationId) => ({
      product: p,
      amortizationId,
      amount: p.minAmount + (p.maxAmount - p.minAmount) / 3,
      termMonths: Math.min(36, p.maxTermMonths),
    })),
  );

  for (const c of cases) {
    const kind = c.amortizationId === "1" ? "francesa" : "alemana";
    const label = `${c.product.label} / ${kind}`;

    it(`${label}: la suma de capital equivale al principal`, () => {
      const r = ok(
        simulateCredit({
          creditTypeId: c.product.id,
          amount: c.amount,
          termMonths: c.termMonths,
          amortizationId: c.amortizationId,
        }),
      );
      const sumaCapital = r.table.reduce((acc, row) => acc + row.capital, 0);
      expect(sumaCapital).toBeCloseTo(c.amount, 2);
      expect(r.totals.totalCapital).toBeCloseTo(c.amount, 2);
    });

    it(`${label}: el saldo final es cero`, () => {
      const r = ok(
        simulateCredit({
          creditTypeId: c.product.id,
          amount: c.amount,
          termMonths: c.termMonths,
          amortizationId: c.amortizationId,
        }),
      );
      expect(Math.abs(r.table.at(-1)!.balance)).toBeLessThan(CENT);
    });

    it(`${label}: genera exactamente una fila por mes y la tasa es la del producto`, () => {
      const r = ok(
        simulateCredit({
          creditTypeId: c.product.id,
          amount: c.amount,
          termMonths: c.termMonths,
          amortizationId: c.amortizationId,
        }),
      );
      expect(r.table).toHaveLength(c.termMonths);
      expect(r.table.map((row) => row.month)).toEqual(
        Array.from({ length: c.termMonths }, (_, i) => i + 1),
      );
      expect(r.rate).toBe(c.product.annualRate);
    });

    it(`${label}: todos los valores son finitos y no negativos`, () => {
      const r = ok(
        simulateCredit({
          creditTypeId: c.product.id,
          amount: c.amount,
          termMonths: c.termMonths,
          amortizationId: c.amortizationId,
        }),
      );
      for (const row of r.table) {
        for (const [campo, valor] of Object.entries(row)) {
          expect(Number.isFinite(valor), `${campo} no es finito`).toBe(true);
          expect(valor, `${campo} es negativo`).toBeGreaterThanOrEqual(-CENT);
        }
      }
    });
  }

  it("francesa: la cuota es constante en todas las filas", () => {
    const r = ok(
      simulateCredit({ creditTypeId: "2", amount: 5000, termMonths: 36, amortizationId: "1" }),
    );
    const cuotas = new Set(r.table.map((row) => row.cuota.toFixed(6)));
    expect(cuotas.size).toBe(1);
  });

  it("alemana: el capital es constante y la cuota decrece estrictamente", () => {
    const r = ok(
      simulateCredit({ creditTypeId: "2", amount: 5000, termMonths: 36, amortizationId: "2" }),
    );
    const capitales = new Set(r.table.map((row) => row.capital.toFixed(6)));
    expect(capitales.size).toBe(1);

    for (let i = 1; i < r.table.length; i++) {
      expect(r.table[i]!.cuota).toBeLessThan(r.table[i - 1]!.cuota);
    }
  });

  it("francesa cuesta más intereses que alemana a igual monto y plazo", () => {
    const base = { creditTypeId: "2", amount: 5000, termMonths: 36 } as const;
    const fr = ok(simulateCredit({ ...base, amortizationId: "1" }));
    const al = ok(simulateCredit({ ...base, amortizationId: "2" }));
    expect(fr.totals.totalInterest).toBeGreaterThan(al.totals.totalInterest);
  });

  it("el total de cuotas equivale a capital + intereses + seguro", () => {
    const r = ok(
      simulateCredit({ creditTypeId: "3", amount: 20000, termMonths: 48, amortizationId: "1" }),
    );
    const { totalCapital, totalInterest, totalSeguro, totalCuota } = r.totals;
    // En la francesa la cuota se deriva de cuota_base, que amortiza el capital de forma
    // exacta, así que la identidad se cumple al centavo.
    expect(totalCuota).toBeCloseTo(totalCapital + totalInterest + totalSeguro, 2);
  });
});

describe("simulateCredit — guardas de entrada", () => {
  const valido = { creditTypeId: "2", amount: 5000, amortizationId: "1" };

  // El bug original: la validación solo acotaba el plazo por ARRIBA, así que term=0 daba
  // factor = 1-(1+r)^0 = 0 -> cuota = Infinity -> el bucle nunca corría -> HTTP 200 con
  // tabla vacía y todos los totales en 0, presentado como simulación válida.
  const plazosInvalidos = [0, -6, 0.5, NaN, Infinity, -Infinity, 61];

  for (const termMonths of plazosInvalidos) {
    it(`rechaza plazo ${String(termMonths)} sin devolver una tabla`, () => {
      const r = simulateCredit({ ...valido, termMonths });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.error).toBeTruthy();
    });
  }

  it("nunca devuelve Infinity ni NaN, ni una tabla vacía, para ningún plazo inválido", () => {
    for (const termMonths of plazosInvalidos) {
      const r = simulateCredit({ ...valido, termMonths });
      // La clave: no basta con que falle, es que NO puede devolver ok con tabla vacía.
      expect(r.ok && r.value.table.length === 0).toBe(false);
    }
  });

  it("acepta el plazo mínimo y el máximo de cada producto", () => {
    for (const p of CREDIT_PRODUCTS) {
      const amount = p.minAmount;
      for (const termMonths of [MIN_TERM_MONTHS, p.maxTermMonths]) {
        const r = simulateCredit({
          creditTypeId: p.id,
          amount,
          termMonths,
          amortizationId: "1",
        });
        expect(r.ok, `${p.label} con plazo ${termMonths} debería ser válido`).toBe(true);
        if (r.ok) expect(r.value.table).toHaveLength(termMonths);
      }
    }
  });

  it("rechaza montos fuera del rango del producto e informa el rango", () => {
    for (const p of CREDIT_PRODUCTS) {
      for (const amount of [p.minAmount - 0.01, p.maxAmount + 0.01]) {
        const r = simulateCredit({
          creditTypeId: p.id,
          amount,
          termMonths: 12,
          amortizationId: "1",
        });
        expect(r.ok, `${p.label} con monto ${amount} debería fallar`).toBe(false);
      }
    }
  });

  it("rechaza montos no numéricos o no positivos", () => {
    for (const amount of [0, -100, NaN, Infinity]) {
      const r = simulateCredit({ ...valido, amount, termMonths: 12 });
      expect(r.ok).toBe(false);
    }
  });

  it("rechaza tipo de crédito y amortización inválidos", () => {
    expect(simulateCredit({ ...valido, creditTypeId: "9", termMonths: 12 }).ok).toBe(false);
    expect(simulateCredit({ ...valido, amortizationId: "3", termMonths: 12 }).ok).toBe(false);
    expect(simulateCredit({ ...valido, amortizationId: "", termMonths: 12 }).ok).toBe(false);
  });
});

describe("simulateCredit — golden master contra la API previa al refactor", () => {
  // Preserva la aritmética heredada al centavo. Los casos con prefijo BUG- se excluyen
  // a propósito: documentan comportamiento incorrecto que este refactor corrige.
  const casos = Object.entries(legacySnapshot.credits).filter(
    ([nombre, caso]) => !nombre.startsWith("BUG-") && caso.status === 200,
  );

  it("cubre al menos 8 casos válidos del snapshot", () => {
    expect(casos.length).toBeGreaterThanOrEqual(8);
  });

  for (const [nombre, caso] of casos) {
    it(`${nombre}: idéntico al output heredado`, () => {
      const req = caso.request as Record<
        "tipoCredito" | "amount" | "term" | "amortizacion",
        string
      >;
      const r = ok(
        simulateCredit({
          creditTypeId: String(req.tipoCredito),
          amount: parseFloat(req.amount),
          termMonths: parseInt(req.term, 10),
          amortizationId: String(req.amortizacion),
        }),
      );
      const esperado = caso.body as unknown as AmortizationResult;

      expect(r.rate).toBe(esperado.rate);
      expect(r.table).toHaveLength(esperado.table.length);
      expect(r.totals.totalCapital).toBeCloseTo(esperado.totals.totalCapital, 6);
      expect(r.totals.totalInterest).toBeCloseTo(esperado.totals.totalInterest, 6);
      expect(r.totals.totalSeguro).toBeCloseTo(esperado.totals.totalSeguro, 6);
      expect(r.totals.totalCuota).toBeCloseTo(esperado.totals.totalCuota, 6);

      for (let i = 0; i < esperado.table.length; i++) {
        for (const campo of ["capital", "interest", "seguro", "cuota", "balance"] as const) {
          expect(r.table[i]![campo], `fila ${i + 1}, ${campo}`).toBeCloseTo(
            esperado.table[i]![campo],
            6,
          );
        }
      }
    });
  }
});
