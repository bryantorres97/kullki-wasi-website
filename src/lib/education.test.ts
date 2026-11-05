import { describe, expect, it } from "vitest";
import { budgetPlan } from "./education";

describe("budgetPlan", () => {
  it("reparte el ingreso en 50/30/20 y dimensiona el fondo de emergencia", () => {
    expect(budgetPlan(1000)).toEqual({
      needs: 500,
      wants: 300,
      savings: 200,
      emergencyFundMin: 1500,
      emergencyFundMax: 3000,
      monthsToEmergencyFund: 8,
    });
  });

  it("redondea a centavos y las partes suman el ingreso", () => {
    const plan = budgetPlan(333.33)!;
    expect(plan.wants).toBe(100);
    expect(plan.needs + plan.wants + plan.savings).toBeCloseTo(333.33, 1);
  });

  it.each([0, -50, Number.NaN, Number.POSITIVE_INFINITY])(
    "sin ingreso válido (%s) no hay plan",
    (v) => {
      expect(budgetPlan(v)).toBeUndefined();
    },
  );
});
