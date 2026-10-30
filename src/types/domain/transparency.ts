import type { Document, Markdown, PageHeader, Seo, Stat } from "./shared";

export interface TransparencyPage {
  header: PageHeader;
  intro?: Markdown;
  indicators: Stat[];
  /** Fecha de corte de los indicadores, ISO. Se muestra junto a ellos. */
  indicatorsAsOf?: string;
  ratesNote?: Markdown;
  seo: Seo;
}

export interface DocumentPeriod {
  label: string;
  documents: Document[];
}

export interface DocumentCategory {
  id: string;
  slug: string;
  title: string;
  href: string;
  description?: string;
  icon?: string;
  periods: DocumentPeriod[];
}

export type RateSheetKind = "tasas-activas" | "tasas-pasivas" | "tarifario" | "costos";

export interface RateSheet {
  id: string;
  title: string;
  kind: RateSheetKind;
  kindLabel: string;
  /** ISO `YYYY-MM-DD`. */
  effectiveFrom?: string;
  href: string;
  ext?: string;
  note?: string;
}
