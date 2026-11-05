import { describe, expect, it, vi } from "vitest";
import { formatFileSize } from "@/lib/format";
import { normalize, slugify } from "@/lib/utils/normalize";
import { mapDocumentCategory, mapSubcategory } from "@/mappers/transparency.mapper";
import {
  categoryEntries,
  directDocument,
  documentCount,
  documentMeta,
  entryHref,
  entryLabel,
  isPreviewable,
  latestDocuments,
  searchDocuments,
  subcategoryCountLabel,
  subcategoryYears,
} from "./documents";

vi.stubEnv("STRAPI_URL", "http://localhost:1337");
vi.stubEnv("STRAPI_API_TOKEN", "test");

const FILE = { url: "/uploads/a.pdf", ext: ".pdf", size: 18.4 };
const raw = (over: object) => ({
  id: 1,
  documentId: "abc",
  slug: "balance",
  title: "Balance",
  ...over,
});
const month = (title: string, date?: string) => ({ title, date, documents: [{ file: FILE }] });

describe("normalize / slugify", () => {
  it("quita tildes y mayúsculas", () => {
    expect(normalize("  AUDITORÍA ")).toBe("auditoria");
    expect(slugify("Información de Marzo, 2026")).toBe("informacion-de-marzo-2026");
  });
});

describe("mapDocumentCategory", () => {
  it("sin sección es Transparencia; con sección, su ruta", () => {
    expect(mapDocumentCategory(raw({})).href).toBe("/transparencia/balance");
    const gov = mapDocumentCategory(raw({ section: "gobernanza" }));
    expect(gov.href).toBe("/nosotros/gobernanza/balance");
  });

  it("el archivo sin título toma el de su subcategoría o categoría", () => {
    const c = mapDocumentCategory(
      raw({ documents: [{ file: FILE }], subcategories: [month("Enero 2026", "2026-01-31")] }),
    );
    expect(c.documents[0]!.title).toBe("Balance");
    expect(c.subcategories[0]!.documents[0]!.title).toBe("Enero 2026");
    expect(c.documents[0]!.size).toBe(18.4);
  });

  it("descarta adjuntos sin archivo y subcategorías que quedan vacías", () => {
    expect(mapSubcategory({ title: "Enero", documents: [{ title: "x" }] })).toBeNull();
    expect(mapSubcategory({ documents: [{ file: FILE }] })).toBeNull();
  });

  it("ordena por fecha descendente; las que no tienen fecha van después, en su orden", () => {
    const c = mapDocumentCategory(
      raw({
        subcategories: [
          month("Sin fecha B"),
          month("Enero 2026", "2026-01-31"),
          month("Sin fecha A"),
          month("Marzo 2026", "2026-03-31"),
        ],
      }),
    );
    expect(c.subcategories.map((s) => s.title)).toEqual([
      "Marzo 2026",
      "Enero 2026",
      "Sin fecha B",
      "Sin fecha A",
    ]);
  });

  it("la fecha sale del documento si la subcategoría no la trae", () => {
    const sub = mapSubcategory({
      title: "Marzo",
      documents: [{ file: FILE, date: "2026-03-31" }],
    });
    expect(sub).toMatchObject({ date: "2026-03-31", year: 2026 });
  });

  it("títulos repetidos no comparten URL", () => {
    const c = mapDocumentCategory(raw({ subcategories: [month("Anexo"), month("Anexo")] }));
    expect(c.subcategories.map((s) => s.slug)).toEqual(["anexo", "anexo-2"]);
  });
});

describe("helpers de categoría", () => {
  const category = mapDocumentCategory(
    raw({
      documents: [{ title: "Resumen", file: FILE, date: "2024-01-01" }],
      subcategories: [
        month("Diciembre 2025", "2025-12-31"),
        {
          title: "Marzo 2026",
          date: "2026-03-31",
          documents: [
            { title: "Balance", file: FILE },
            { title: "Notas de auditoría", file: FILE, date: "2026-04-02" },
          ],
        },
      ],
    }),
  );

  it("cada archivo tiene una clave única y enlazable", () => {
    const keys = categoryEntries(category).map((e) => e.key);
    expect(keys).toEqual(["archivo-1", "marzo-2026", "marzo-2026--2", "diciembre-2025"]);
    expect(new Set(keys).size).toBe(keys.length);
    expect(entryHref(category, categoryEntries(category)[1]!)).toBe(
      "/transparencia/balance?doc=marzo-2026",
    );
    expect(documentCount(category)).toBe(4);
  });

  it("archivo directo solo con un archivo y sin subcategorías", () => {
    expect(directDocument(category)).toBeUndefined();
    const single = mapDocumentCategory(raw({ documents: [{ file: FILE }] }));
    expect(directDocument(single)?.title).toBe("Balance");
    const withSub = mapDocumentCategory(
      raw({ documents: [{ file: FILE }], subcategories: [month("Enero")] }),
    );
    expect(directDocument(withSub)).toBeUndefined();
  });

  it("años solo si todas las subcategorías tienen fecha", () => {
    expect(subcategoryYears(category.subcategories)).toEqual([2026, 2025]);
    const mixed = mapDocumentCategory(
      raw({ subcategories: [month("A", "2026-01-01"), month("Integrantes")] }),
    );
    expect(subcategoryYears(mixed.subcategories)).toEqual([]);
    expect(subcategoryCountLabel(mixed.subcategories)).toBe("2 apartados");
    expect(subcategoryCountLabel(category.subcategories)).toBe("2 períodos");
  });

  it("la búsqueda ignora tildes, cruza niveles y exige todas las palabras", () => {
    const titles = (q: string) => searchDocuments([category], q).map((h) => h.entry.key);
    expect(titles("auditoria")).toEqual(["marzo-2026--2"]);
    expect(titles("marzo balance")).toEqual(["marzo-2026", "marzo-2026--2"]);
    expect(titles("diciembre marzo")).toEqual([]);
    expect(titles("   ")).toEqual([]);
  });

  it("la etiqueta de un archivo no repite la categoría ni la subcategoría", () => {
    const [direct, first, second, single] = categoryEntries(category);
    expect(entryLabel(category, direct!)).toBe("Resumen");
    expect(entryLabel(category, first!)).toBe("Marzo 2026");
    expect(entryLabel(category, second!)).toBe("Marzo 2026 · Notas de auditoría");
    expect(entryLabel(category, single!)).toBe("Diciembre 2025");
    const only = mapDocumentCategory(raw({ documents: [{ file: FILE }] }));
    expect(entryLabel(only, categoryEntries(only)[0]!)).toBe("Documento vigente");
  });

  it("últimas publicaciones: solo con fecha y las más recientes primero", () => {
    const latest = latestDocuments([category], 2).map((h) => h.entry.key);
    expect(latest).toEqual(["marzo-2026--2", "archivo-1"]);
  });

  it("metadatos y formatos", () => {
    expect(formatFileSize(18.4)).toBe("18 KB");
    expect(formatFileSize(2460)).toBe("2,4 MB");
    expect(formatFileSize(0.2)).toBe("1 KB");
    expect(documentMeta({ title: "x", href: "h", ext: "pdf", size: 18.4, external: false })).toBe(
      "PDF · 18 KB",
    );
    expect(documentMeta({ title: "x", href: "h", external: true })).toBe("Enlace");
    expect(isPreviewable({ title: "x", href: "h", ext: "pdf", external: false })).toBe(true);
    expect(isPreviewable({ title: "x", href: "h", ext: "xlsx", external: false })).toBe(false);
    expect(isPreviewable({ title: "x", href: "h", external: true })).toBe(false);
  });
});
