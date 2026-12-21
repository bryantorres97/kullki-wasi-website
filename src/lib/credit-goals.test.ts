import { describe, expect, it } from "vitest";
import { availableGoals, matchesGoal } from "./credit-goals";

describe("credit goals", () => {
  it("solo ofrece objetivos con algún crédito publicado", () => {
    expect(availableGoals(["credi-auto", "consumo"]).map((g) => g.key)).toEqual([
      "vehiculo",
      "personal",
    ]);
  });

  it("sin objetivo elegido entran todos, también los créditos sin asignar", () => {
    expect(matchesGoal("credito-nuevo", null)).toBe(true);
    expect(matchesGoal("credito-nuevo", "negocio")).toBe(false);
    expect(matchesGoal("credi-avanza", "negocio")).toBe(true);
  });
});
