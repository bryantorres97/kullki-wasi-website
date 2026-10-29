import { creditProductById, type CreditProduct, type CreditSettings } from "./rates-config";

export type AmortizationKind = "francesa" | "alemana";

export interface AmortizationRow {
  month: number;
  capital: number;
  interest: number;
  seguro: number;
  cuota: number;
  balance: number;
}

export interface AmortizationResult {
  table: AmortizationRow[];
  totals: {
    totalCapital: number;
    totalInterest: number;
    totalSeguro: number;
    totalCuota: number;
  };
  rate: number;
}

export interface AmortizationInput {
  /** Id de producto de `credit.products`. */
  creditTypeId: string;
  amount: number;
  termMonths: number;
  /** "1" = francesa (cuota fija), "2" = alemana (capital fijo). */
  amortizationId: string;
}

export type FinanceResult<T> = { ok: true; value: T } | { ok: false; error: string };

const fail = (error: string): { ok: false; error: string } => ({ ok: false, error });

function parseAmortizationKind(id: string): AmortizationKind | null {
  if (id === "1") return "francesa";
  if (id === "2") return "alemana";
  return null;
}

/**
 * Valida monto y plazo contra el producto.
 *
 * La versión anterior solo acotaba el plazo por ARRIBA (`meses <= 60`), y de ahí salían
 * dos bugs:
 *   - `term = 0` → factor = 1 - (1+r)^0 = 0 → cuota = Infinity → el bucle nunca corre →
 *     HTTP 200 con `table: []` y todos los totales en 0, presentado como simulación válida.
 *   - `term = -6` → mismo resultado.
 *   - `term = ""` → parseInt("") = NaN → `NaN <= 60` es false → error engañoso
 *     "El plazo máximo es de 60 meses".
 */
function validate(
  product: CreditProduct,
  minTermMonths: number,
  amount: number,
  termMonths: number,
): { ok: true } | { ok: false; error: string } {
  if (!Number.isFinite(amount) || amount <= 0) {
    return fail("El monto debe ser numérico y mayor a 0.");
  }
  if (amount < product.minAmount || amount > product.maxAmount) {
    const fmt = (n: number) => n.toLocaleString("en-US");
    return fail(
      `El monto debe ser desde $${fmt(product.minAmount)} hasta $${fmt(product.maxAmount)}.`,
    );
  }
  if (!Number.isInteger(termMonths)) {
    return fail("El plazo debe ser un número entero de meses.");
  }
  if (termMonths < minTermMonths) {
    return fail(`El plazo mínimo es de ${minTermMonths} mes.`);
  }
  if (termMonths > product.maxTermMonths) {
    return fail(`El plazo máximo es de ${product.maxTermMonths} meses.`);
  }
  return { ok: true };
}

export function simulateCredit(
  input: AmortizationInput,
  credit: CreditSettings,
): FinanceResult<AmortizationResult> {
  const product = creditProductById(credit, String(input.creditTypeId));
  if (!product) return fail("Tipo de crédito no válido.");

  const kind = parseAmortizationKind(String(input.amortizationId));
  if (!kind) return fail("Tipo de amortización inválida.");

  const monto = input.amount;
  const meses = input.termMonths;

  const validation = validate(product, credit.minTermMonths, monto, meses);
  if (!validation.ok) return validation;

  // El orden de las operaciones se preserva tal cual estaba en la ruta original para que
  // el resultado sea idéntico al centavo. Ver el fixture en __fixtures__/.
  const anualRate = product.annualRate / 100;
  const montlyRate = anualRate / 12;
  const fixedSeguroMensual = (monto * credit.insuranceAnnualRate) / 12;

  const table: AmortizationRow[] = [];
  let totalCapital = 0;
  let totalInterest = 0;
  let totalSeguro = 0;
  let totalCuota = 0;
  let remainingBalance = monto;

  if (kind === "francesa") {
    const factor = 1 - Math.pow(1 + montlyRate, -meses);
    const cuota_base = (monto * montlyRate) / factor;

    for (let i = 1; i <= meses; i++) {
      const interestMensual = remainingBalance * montlyRate;
      const capitalMensual = cuota_base - interestMensual;
      const cuotaTotalMensual = cuota_base + fixedSeguroMensual;

      table.push({
        month: i,
        capital: capitalMensual,
        interest: interestMensual,
        seguro: fixedSeguroMensual,
        cuota: cuotaTotalMensual,
        balance: remainingBalance - capitalMensual,
      });

      remainingBalance -= capitalMensual;
      totalCapital += capitalMensual;
      totalInterest += interestMensual;
      totalSeguro += fixedSeguroMensual;
      totalCuota += cuotaTotalMensual;
    }
  } else {
    const capitalFixedMensual = monto / meses;

    for (let i = 1; i <= meses; i++) {
      const interestMensual = remainingBalance * montlyRate;
      const cuotaTotalMensual = capitalFixedMensual + interestMensual + fixedSeguroMensual;

      table.push({
        month: i,
        capital: capitalFixedMensual,
        interest: interestMensual,
        seguro: fixedSeguroMensual,
        cuota: cuotaTotalMensual,
        balance: remainingBalance - capitalFixedMensual,
      });

      remainingBalance -= capitalFixedMensual;
      totalCapital += capitalFixedMensual;
      totalInterest += interestMensual;
      totalSeguro += fixedSeguroMensual;
      totalCuota += cuotaTotalMensual;
    }
  }

  return {
    ok: true,
    value: {
      table,
      totals: { totalCapital, totalInterest, totalSeguro, totalCuota },
      rate: product.annualRate,
    },
  };
}
