import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PHONES } from "@/config/institution";
import { SimulatorUnavailable } from "./primitives";

describe("SimulatorUnavailable", () => {
  it("explica la situación y ofrece llamar a la cooperativa", () => {
    render(<SimulatorUnavailable />);
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Simulador temporalmente no disponible/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: `Llamar al ${PHONES.main}` })).toHaveAttribute(
      "href",
      `tel:${PHONES.mainE164}`,
    );
  });

  it("no muestra ninguna cifra de tasa", () => {
    const { container } = render(<SimulatorUnavailable />);
    expect(container.textContent).not.toMatch(/%/);
  });
});
