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

/** Página del sitio donde se publica una categoría. */
export type DocumentSection = "transparencia" | "gobernanza";

export interface DocumentSubcategory {
  /** Único dentro de la categoría; identifica el archivo en la URL (`?doc=enero-2026`). */
  slug: string;
  title: string;
  description?: string;
  /** Fecha de corte, ISO. Ordena del más reciente al más antiguo y agrupa por año. */
  date?: string;
  year?: number;
  documents: Document[];
}

/**
 * Admite tres formas: un solo archivo (se abre directamente), varios archivos sueltos, o
 * subcategorías con sus archivos. Lo que distingue a cada una se deduce del contenido: el
 * editor no tiene que declararlo.
 */
export interface DocumentCategory {
  id: string;
  slug: string;
  title: string;
  href: string;
  section: DocumentSection;
  description?: string;
  icon?: string;
  /** Aparece en los accesos rápidos de la sección. */
  featured: boolean;
  /** Archivos colgados directamente de la categoría. */
  documents: Document[];
  subcategories: DocumentSubcategory[];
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
