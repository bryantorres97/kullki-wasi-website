import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { normalize } from "@/lib/utils/normalize";
import { DocumentTable } from "./document-table";

const doc = (title: string, date?: string) => ({
  title,
  date,
  href: `https://cdn.test/${encodeURIComponent(title)}.pdf`,
  ext: "pdf",
  external: false,
});

const periods = [
  {
    label: "2026",
    documents: [doc("Balance de marzo 2026", "2026-03-31"), doc("Balance de febrero 2026")],
  },
  { label: "2025", documents: [doc("Informe de auditoría 2025", "2025-12-31")] },
];

describe("normalize", () => {
  it("quita tildes y mayúsculas", () => {
    expect(normalize("  AUDITORÍA ")).toBe("auditoria");
  });
});

describe("DocumentTable", () => {
  afterEach(cleanup);

  it("muestra el primer período y cambia al elegir otro", () => {
    render(<DocumentTable periods={periods} title="Estados financieros" />);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("2 documentos en 2026");

    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    expect(
      within(screen.getByRole("table")).getByText("Informe de auditoría 2025"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2025" })).toHaveAttribute("aria-pressed", "true");
  });

  it("la búsqueda recorre todos los períodos y no distingue tildes", () => {
    render(<DocumentTable periods={periods} title="Estados financieros" />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "auditoria" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 resultado");
    const rows = within(screen.getByRole("table")).getAllByRole("row");
    expect(rows[1]).toHaveTextContent("Informe de auditoría 2025");
    expect(rows[1]).toHaveTextContent("2025");
  });

  it("cada documento tiene enlace de descarga con nombre propio", () => {
    render(<DocumentTable periods={periods} title="Estados financieros" />);
    const link = screen.getAllByRole("link", { name: /Descargar Balance de marzo 2026/ })[0]!;
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("sin coincidencias, mensaje en lugar de tabla", () => {
    render(<DocumentTable periods={periods} title="Estados financieros" />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.getByText(/No encontramos documentos/)).toBeInTheDocument();
  });
});
