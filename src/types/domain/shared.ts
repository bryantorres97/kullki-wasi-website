/**
 * Tipos de dominio compartidos. Es lo único que ven las páginas: sin `null` (una lista que
 * falta es `[]`, un opcional que falta es `undefined`) y sin nada de la forma de Strapi.
 *
 * Los textos `markdown` vienen del `richtext` de Strapi y se renderizan con `Prose`.
 */

export type Markdown = string;

export interface Image {
  src: string;
  alt: string;
  /** Ausentes en SVG o media sin metadatos: el componente usa `fill`. */
  width?: number;
  height?: number;
  mime?: string;
}

export type LinkVariant = "primary" | "accent" | "outline" | "link";

export interface Link {
  label: string;
  href: string;
  external: boolean;
  variant: LinkVariant;
}

export interface Seo {
  title?: string;
  description?: string;
  image?: Image;
}

export interface PageHeader {
  eyebrow?: string;
  title: string;
  intro?: string;
  poster?: Image;
  links: Link[];
}

export interface Feature {
  title: string;
  description?: string;
  /** Nombre de icono de lucide (`piggy-bank`), resuelto por el componente. */
  icon?: string;
  image?: Image;
}

export interface Stat {
  label: string;
  value: string;
  icon?: string;
  source?: string;
}

export interface FaqItem {
  question: string;
  answer: Markdown;
}

export interface Document {
  title: string;
  /** ISO `YYYY-MM-DD`. */
  date?: string;
  href: string;
  /** `pdf`, `xlsx`… para la etiqueta del enlace. Ausente en enlaces externos. */
  ext?: string;
  /** Tamaño en KB, como lo guarda Strapi. Ausente en enlaces externos. */
  size?: number;
  external: boolean;
}

export type CtaTone = "green" | "dark" | "yellow";

export interface CtaBand {
  title: string;
  text?: string;
  links: Link[];
  tone: CtaTone;
}

export interface Video {
  title?: string;
  youtubeId: string;
  poster?: Image;
}

export interface Pagination {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
}
