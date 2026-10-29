import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn", () => {
  it("conserva tamaño y color de texto propios a la vez", () => {
    expect(cn("text-display-lg", "text-brand-700")).toBe("text-display-lg text-brand-700");
  });

  it("resuelve conflictos dentro del mismo grupo", () => {
    expect(cn("text-body", "text-caption")).toBe("text-caption");
    expect(cn("bg-brand-600", "bg-brand-700")).toBe("bg-brand-700");
    expect(cn("shadow-card", "shadow-seal")).toBe("shadow-seal");
  });
});
