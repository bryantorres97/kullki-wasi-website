import { formatDate, formatFileSize } from "@/lib/format";
import { normalize } from "@/lib/utils/normalize";
import type { Document } from "@/types/domain/shared";
import type { DocumentCategory, DocumentSubcategory } from "@/types/domain/transparency";

/** Un archivo de una categoría con la clave que lo identifica en la URL (`?doc=`). */
export interface DocumentEntry {
  key: string;
  document: Document;
  subcategory?: DocumentSubcategory;
}

export function categoryEntries(category: DocumentCategory): DocumentEntry[] {
  return [
    ...category.documents.map((document, i) => ({ key: `archivo-${i + 1}`, document })),
    ...category.subcategories.flatMap((subcategory) =>
      subcategory.documents.map((document, i) => ({
        key: i === 0 ? subcategory.slug : `${subcategory.slug}--${i + 1}`,
        document,
        subcategory,
      })),
    ),
  ];
}

export const documentCount = (category: DocumentCategory) =>
  category.documents.length + category.subcategories.reduce((n, s) => n + s.documents.length, 0);

/** El archivo único de una categoría sin subcategorías: su tarjeta lo abre directamente. */
export const directDocument = (category: DocumentCategory): Document | undefined =>
  category.subcategories.length === 0 && category.documents.length === 1
    ? category.documents[0]
    : undefined;

/** «Períodos» solo si todas tienen fecha; un consejo con «Integrantes» no tiene períodos. */
export function subcategoryCountLabel(subcategories: readonly DocumentSubcategory[]): string {
  const n = subcategories.length;
  return subcategories.every((s) => s.date)
    ? `${n} ${n === 1 ? "período" : "períodos"}`
    : `${n} ${n === 1 ? "apartado" : "apartados"}`;
}

/** Años de las subcategorías, del más reciente al más antiguo. Vacío si alguna no tiene fecha. */
export function subcategoryYears(subcategories: readonly DocumentSubcategory[]): number[] {
  if (subcategories.some((s) => s.year === undefined)) return [];
  return [...new Set(subcategories.map((s) => s.year!))].sort((a, b) => b - a);
}

/** `PDF · 18 KB · 31 de marzo de 2026`, con lo que se conozca. */
export function documentMeta(document: Document): string {
  const kind = document.ext ? document.ext.toUpperCase() : document.external ? "Enlace" : "Archivo";
  return [
    kind,
    document.size ? formatFileSize(document.size) : null,
    document.date ? formatDate(document.date) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Solo los PDF propios se muestran en la página; el resto se abre aparte. */
export const isPreviewable = (document: Document) => !document.external && document.ext === "pdf";

export const entryHref = (category: DocumentCategory, entry: DocumentEntry) =>
  `${category.href}?doc=${entry.key}`;

/**
 * Nombre de un archivo junto al de su categoría, sin repetirla: `Marzo 2026`, `Marzo 2026 ·
 * Notas explicativas`; el archivo directo de «Costos financieros» dice «Documento vigente».
 */
export function entryLabel(category: DocumentCategory, entry: DocumentEntry): string {
  const { document, subcategory } = entry;
  if (!subcategory) return document.title === category.title ? "Documento vigente" : document.title;
  return document.title === subcategory.title || document.title === category.title
    ? subcategory.title
    : `${subcategory.title} · ${document.title}`;
}

export interface DocumentHit {
  category: DocumentCategory;
  entry: DocumentEntry;
}

const allHits = (categories: readonly DocumentCategory[]): DocumentHit[] =>
  categories.flatMap((category) => categoryEntries(category).map((entry) => ({ category, entry })));

/** Busca en documento, subcategoría y categoría, sin distinguir tildes. Todas las palabras. */
export function searchDocuments(
  categories: readonly DocumentCategory[],
  query: string,
): DocumentHit[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return allHits(categories).filter(({ category, entry }) => {
    const haystack = normalize(
      `${category.title} ${entry.subcategory?.title ?? ""} ${entry.document.title}`,
    );
    return words.every((word) => haystack.includes(word));
  });
}

/** Los archivos con fecha más recientes de varias categorías. */
export function latestDocuments(
  categories: readonly DocumentCategory[],
  limit: number,
): DocumentHit[] {
  return allHits(categories)
    .filter(({ entry }) => entry.document.date)
    .sort((a, b) => b.entry.document.date!.localeCompare(a.entry.document.date!))
    .slice(0, limit);
}
