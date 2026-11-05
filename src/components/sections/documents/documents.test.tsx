import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Document } from "@/types/domain/shared";
import type { DocumentCategory, DocumentSubcategory } from "@/types/domain/transparency";
import { DocumentExplorer } from "./document-explorer";
import { DocumentLibrary } from "./document-library";

const doc = (title: string, date?: string, ext = "pdf"): Document => ({
  title,
  date,
  href: `https://cdn.test/${encodeURIComponent(title)}.${ext}`,
  ext,
  size: 18,
  external: false,
});

const sub = (
  title: string,
  date: string | undefined,
  documents: Document[],
): DocumentSubcategory => ({
  slug: title.toLowerCase().replace(/\s+/g, "-"),
  title,
  date,
  year: date ? Number(date.slice(0, 4)) : undefined,
  documents,
});

const category = (over: Partial<DocumentCategory>): DocumentCategory => ({
  id: over.slug ?? "balance-general",
  slug: "balance-general",
  title: "Balance general",
  href: `/transparencia/${over.slug ?? "balance-general"}`,
  section: "transparencia",
  featured: false,
  documents: [],
  subcategories: [],
  ...over,
});

const byYears = category({
  subcategories: [
    sub("Marzo 2026", "2026-03-31", [doc("Marzo 2026", "2026-03-31")]),
    sub("Enero 2026", "2026-01-31", [
      doc("Balance de enero", "2026-01-31"),
      doc("Notas de enero", "2026-01-31"),
    ]),
    sub("Diciembre 2025", "2025-12-31", [doc("Diciembre 2025", "2025-12-31")]),
  ],
});

/** Simula el navegador: escritorio con visor de PDF, o móvil sin él. */
function browser(canPreview: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: canPreview,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  Object.defineProperty(navigator, "pdfViewerEnabled", { value: canPreview, configurable: true });
}

beforeEach(() => window.history.replaceState(null, "", "/"));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("DocumentExplorer en escritorio", () => {
  beforeEach(() => browser(true));

  it("abre el más reciente y muestra solo su año", () => {
    render(<DocumentExplorer category={byYears} />);
    expect(screen.getByTitle("Marzo 2026").tagName).toBe("IFRAME");
    expect(screen.getByRole("button", { name: "2026" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("link", { name: /Diciembre 2025/ })).not.toBeInTheDocument();
  });

  it("elegir otro año y período cambia el visor y la URL", () => {
    render(<DocumentExplorer category={byYears} />);
    fireEvent.click(screen.getByRole("button", { name: "2025" }));
    const list = within(screen.getByRole("navigation"));
    fireEvent.click(list.getByRole("link", { name: /Diciembre 2025/ }));
    expect(screen.getByTitle("Diciembre 2025")).toBeInTheDocument();
    expect(window.location.search).toBe("?doc=diciembre-2025");
    expect(list.getByRole("link", { name: /Diciembre 2025/ })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("?doc= selecciona el archivo y su año; una clave desconocida cae al primero", () => {
    window.history.replaceState(null, "", "/?doc=enero-2026--2");
    const { unmount } = render(<DocumentExplorer category={byYears} />);
    expect(screen.getByTitle("Notas de enero")).toBeInTheDocument();
    unmount();

    window.history.replaceState(null, "", "/?doc=no-existe");
    render(<DocumentExplorer category={byYears} />);
    expect(screen.getByTitle("Marzo 2026")).toBeInTheDocument();
  });

  it("una subcategoría con varios archivos se despliega", () => {
    render(<DocumentExplorer category={byYears} />);
    const toggle = screen.getByRole("button", { name: /Enero 2026/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /Notas de enero/ })).toBeInTheDocument();
  });

  it("un solo archivo no muestra lista, solo el visor", () => {
    render(
      <DocumentExplorer
        category={category({ documents: [doc("Costos financieros", "2026-03-31")] })}
      />,
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByTitle("Costos financieros")).toBeInTheDocument();
  });

  it("un formato sin vista previa ofrece abrirlo", () => {
    render(
      <DocumentExplorer
        category={category({ documents: [doc("Anexo", undefined, "xlsx"), doc("Otro")] })}
      />,
    );
    expect(screen.queryByTitle("Anexo")).not.toBeInTheDocument();
    expect(screen.getByText(/no se puede mostrar/)).toBeInTheDocument();
  });

  it("el buscador aparece con muchos archivos y cruza años", () => {
    const many = category({
      subcategories: Array.from({ length: 7 }, (_, i) =>
        sub(`Mes ${i + 1} de ${2020 + i}`, `${2020 + i}-01-31`, [
          doc(`Mes ${i + 1} de ${2020 + i}`),
        ]),
      ),
    });
    render(<DocumentExplorer category={many} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "2021" } });
    expect(screen.getByText("1 resultado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mes 2 de 2021/ })).toBeInTheDocument();
  });
});

describe("DocumentExplorer sin visor (móvil)", () => {
  beforeEach(() => browser(false));

  it("no monta iframes y cada fila abre el archivo en otra pestaña", () => {
    render(<DocumentExplorer category={byYears} />);
    expect(screen.queryByTitle("Marzo 2026")).not.toBeInTheDocument();
    const link = screen.getByRole("link", { name: /Marzo 2026/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("href", byYears.subcategories[0]!.documents[0]!.href);
    // Sin `preventDefault`: el navegador sigue el enlace.
    expect(fireEvent.click(link)).toBe(true);
    expect(window.location.search).toBe("");
  });
});

describe("DocumentLibrary", () => {
  const direct = category({
    slug: "costos-financieros",
    title: "Costos financieros",
    documents: [doc("Costos financieros", "2026-03-31")],
  });
  const empty = category({ slug: "informes", title: "Informes" });
  const library = [byYears, direct, empty];

  it("cada forma de categoría tiene su tarjeta", () => {
    browser(false);
    render(<DocumentLibrary categories={library} searchLabel="Buscar" />);
    expect(screen.getByRole("link", { name: /Balance general/ })).toHaveAttribute(
      "href",
      "/transparencia/balance-general",
    );
    expect(screen.getByRole("link", { name: /Balance general/ })).toHaveTextContent(
      "3 períodos · 4 documentos",
    );
    expect(screen.getByRole("link", { name: /Costos financieros/ })).toHaveAttribute(
      "href",
      direct.documents[0]!.href,
    );
    expect(screen.queryByRole("link", { name: /Informes/ })).not.toBeInTheDocument();
    expect(screen.getByText("Publicación en preparación")).toBeInTheDocument();
  });

  it("con visor, el archivo directo se abre en un diálogo sin salir de la página", () => {
    browser(true);
    render(<DocumentLibrary categories={library} searchLabel="Buscar" />);
    const notPrevented = fireEvent.click(screen.getByRole("link", { name: /Costos financieros/ }));
    expect(notPrevented).toBe(false);
    expect(within(screen.getByRole("dialog")).getByTitle("Costos financieros").tagName).toBe(
      "IFRAME",
    );
  });

  it("la búsqueda lista documentos que enlazan a su período", () => {
    browser(false);
    render(<DocumentLibrary categories={library} searchLabel="Buscar" />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "notas enero" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 resultado");
    expect(screen.getByRole("link", { name: /Notas de enero/ })).toHaveAttribute(
      "href",
      "/transparencia/balance-general?doc=enero-2026--2",
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzz" } });
    expect(screen.getByText(/No encontramos documentos/)).toBeInTheDocument();
  });
});
