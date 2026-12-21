import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LegalDocument } from "./legal-document";

// El CMS solo tiene textos provisionales: el documento completo se comprueba aquí.
const page = (body: string) => ({
  title: "Política de privacidad",
  body,
  updatedOn: "2026-10-29",
  seo: {},
});

afterEach(cleanup);

describe("LegalDocument", () => {
  it("un texto provisional se anuncia como en revisión, sin mostrarlo ni fecharlo", () => {
    render(<LegalDocument page={page("**TODO-CONTENIDO:** pendiente")} path="/legal/privacidad" />);
    expect(screen.getByRole("heading", { name: "Documento en revisión" })).toBeInTheDocument();
    expect(screen.queryByText(/TODO-CONTENIDO/)).toBeNull();
    expect(screen.queryByText(/Última actualización/)).toBeNull();
    expect(screen.queryByRole("button", { name: /Imprimir/ })).toBeNull();
  });

  it("cada entrada del índice apunta a su título, aunque se repita", () => {
    const body = "## Datos\n\nUno.\n\n## Usos\n\nDos.\n\n## Datos\n\nTres.";
    render(<LegalDocument page={page(body)} path="/legal/privacidad" />);
    const index = screen.getByRole("navigation", { name: "En este documento" });
    const targets = within(index)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href")!.slice(1));
    expect(targets).toEqual(["datos", "usos", "datos-2"]);
    for (const id of targets) expect(document.getElementById(id)?.tagName).toBe("H2");
    expect(screen.getByText(/Última actualización/)).toBeInTheDocument();
  });

  it("los enlaces a secciones retiradas quedan como texto", () => {
    render(<LegalDocument page={page("Lee [la nota](/noticias/x).")} path="/legal/privacidad" />);
    expect(screen.getByText(/la nota/)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "la nota" })).toBeNull();
  });
});
