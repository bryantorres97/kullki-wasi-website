import { describe, expect, it } from "vitest";
import { initials } from "./person-card";

describe("initials", () => {
  it("ignora títulos, iniciales sueltas y partículas", () => {
    expect(initials("MSc. Juan M. Andagana G.")).toBe("JA");
    expect(initials("Ing. María de la Cruz")).toBe("MC");
    expect(initials("Rosa")).toBe("R");
    expect(initials("  ")).toBe("");
  });
});
