import { documentCategoryHref } from "@/config/routes";
import { optionalText, text } from "@/lib/strapi/nullable";
import { mediaUrl } from "@/lib/strapi/media";
import { slugify } from "@/lib/utils/normalize";
import type {
  StrapiDocumentCategory,
  StrapiRateSheet,
  StrapiSubcategory,
  StrapiTransparencyPage,
} from "@/lib/strapi/schemas/transparency.schema";
import type {
  DocumentCategory,
  DocumentSubcategory,
  RateSheet,
  RateSheetKind,
  TransparencyPage,
} from "@/types/domain/transparency";
import { compact, mapAttachments, mapPageHeader, mapSeo, mapStat } from "./shared.mapper";

export function mapTransparencyPage(raw: StrapiTransparencyPage): TransparencyPage {
  return {
    header: mapPageHeader(raw.header, "Transparencia"),
    intro: optionalText(raw.intro),
    indicators: compact(raw.indicators, mapStat),
    indicatorsAsOf: optionalText(raw.indicatorsAsOf),
    ratesNote: optionalText(raw.ratesNote),
    seo: mapSeo(raw.seo),
  };
}

/** Una subcategoría sin archivos que abrir no se lista. */
export function mapSubcategory(raw: StrapiSubcategory): DocumentSubcategory | null {
  const title = optionalText(raw.title);
  if (!title) return null;
  const documents = mapAttachments(raw.documents, title);
  if (!documents.length) return null;
  const date = optionalText(raw.date) ?? documents[0]!.date;
  return {
    slug: slugify(title),
    title,
    description: optionalText(raw.description),
    date,
    year: date ? Number(date.slice(0, 4)) : undefined,
    documents,
  };
}

/**
 * Con fecha, de la más reciente a la más antigua: Strapi añade las entradas nuevas al final
 * y nadie debería arrastrar «Abril» hasta arriba cada mes. Sin fecha, conservan el orden del
 * panel, después de las fechadas. `sort` es estable.
 */
const byDateDesc = (a: DocumentSubcategory, b: DocumentSubcategory) =>
  a.date && b.date ? b.date.localeCompare(a.date) : a.date ? -1 : b.date ? 1 : 0;

/** Dos títulos iguales darían la misma URL: el segundo recibe un sufijo. */
function withUniqueSlugs(subcategories: DocumentSubcategory[]): DocumentSubcategory[] {
  const seen = new Map<string, number>();
  return subcategories.map((sub) => {
    const n = (seen.get(sub.slug) ?? 0) + 1;
    seen.set(sub.slug, n);
    return n === 1 ? sub : { ...sub, slug: `${sub.slug}-${n}` };
  });
}

export function mapDocumentCategory(raw: StrapiDocumentCategory): DocumentCategory {
  const slug = text(raw.slug, raw.documentId);
  const title = text(raw.title, "Documentos");
  const section = raw.section ?? "transparencia";
  return {
    id: raw.documentId,
    slug,
    title,
    href: documentCategoryHref(slug, section),
    section,
    description: optionalText(raw.description),
    icon: optionalText(raw.icon),
    featured: raw.featured ?? false,
    documents: mapAttachments(raw.documents, title),
    subcategories: withUniqueSlugs(compact(raw.subcategories, mapSubcategory).sort(byDateDesc)),
  };
}

export const RATE_SHEET_LABELS: Record<RateSheetKind, string> = {
  "tasas-activas": "Tasas activas",
  "tasas-pasivas": "Tasas pasivas",
  tarifario: "Tarifario de servicios",
  costos: "Costos de servicios financieros",
};

/** Una hoja sin archivo no es descargable: se descarta. */
export function mapRateSheet(raw: StrapiRateSheet): RateSheet | null {
  const href = mediaUrl(raw.file);
  if (!href || !raw.kind) return null;
  return {
    id: raw.documentId,
    title: text(raw.title, RATE_SHEET_LABELS[raw.kind]),
    kind: raw.kind,
    kindLabel: RATE_SHEET_LABELS[raw.kind],
    effectiveFrom: optionalText(raw.effectiveFrom),
    href,
    ext: optionalText(raw.file?.ext)?.replace(/^\./, "").toLowerCase(),
    note: optionalText(raw.note),
  };
}
