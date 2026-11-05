/**
 * Regla 50/30/20: una guía de presupuesto muy difundida, no un producto ni una cifra
 * regulada. El fondo de emergencia se mide en meses de gastos necesarios.
 */
export const BUDGET_SHARES = { needs: 0.5, wants: 0.3, savings: 0.2 } as const;
export const EMERGENCY_MONTHS = { min: 3, max: 6 } as const;

export interface BudgetPlan {
  needs: number;
  wants: number;
  savings: number;
  emergencyFundMin: number;
  emergencyFundMax: number;
  /** Meses para reunir el fondo mínimo apartando todo el ahorro mensual. */
  monthsToEmergencyFund: number;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** Reparte el ingreso mensual. Sin un ingreso válido no hay plan. */
export function budgetPlan(income: number): BudgetPlan | undefined {
  if (!Number.isFinite(income) || income <= 0) return undefined;
  const needs = income * BUDGET_SHARES.needs;
  const savings = income * BUDGET_SHARES.savings;
  const emergencyFundMin = needs * EMERGENCY_MONTHS.min;
  return {
    needs: cents(needs),
    wants: cents(income * BUDGET_SHARES.wants),
    savings: cents(savings),
    emergencyFundMin: cents(emergencyFundMin),
    emergencyFundMax: cents(needs * EMERGENCY_MONTHS.max),
    monthsToEmergencyFund: Math.ceil(emergencyFundMin / savings),
  };
}
