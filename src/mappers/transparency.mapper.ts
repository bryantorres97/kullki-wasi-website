import { documentCategoryHref } from "@/config/routes";
import { optionalText, text } from "@/lib/strapi/nullable";
import { mediaUrl } from "@/lib/strapi/media";
import type {
  StrapiDocumentCategory,
  StrapiPeriod,
  StrapiRateSheet,
  StrapiTransparencyPage,
} from "@/lib/strapi/schemas/transparency.schema";
import type {
  DocumentCategory,
  DocumentPeriod,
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

/** Un periodo sin documentos descargables no se lista. */
export function mapPeriod(raw: StrapiPeriod): DocumentPeriod | null {
  const label = optionalText(raw.label);
  const documents = mapAttachments(raw.documents);
  return label && documents.length ? { label, documents } : null;
}

export function mapDocumentCategory(raw: StrapiDocumentCategory): DocumentCategory {
  const slug = text(raw.slug, raw.documentId);
  return {
    id: raw.documentId,
    slug,
    title: text(raw.title, "Documentos"),
    href: documentCategoryHref(slug),
    description: optionalText(raw.description),
    icon: optionalText(raw.icon),
    periods: compact(raw.periods, mapPeriod),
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
