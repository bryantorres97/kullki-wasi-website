import type { Feature, Image, Link, Markdown, PageHeader, Seo, Video } from "./shared";

export interface Value {
  title: string;
  description?: string;
  icon?: string;
}

export interface Milestone {
  year: number;
  title: string;
  description?: string;
  image?: Image;
}

export interface ManagerMessage {
  name: string;
  role: string;
  message: Markdown;
  photo?: Image;
}

export interface AboutPage {
  header: PageHeader;
  story?: Markdown;
  storyImage?: Image;
  mission?: string;
  vision?: string;
  values: Value[];
  /** Ordenados por año ascendente. */
  milestones: Milestone[];
  video?: Video;
  seo: Seo;
}

export type GovernanceBody =
  "consejo-administracion" | "consejo-vigilancia" | "gerencia" | "comite";

export interface Person {
  name: string;
  role: string;
  photo?: Image;
}

export interface GovernanceGroup {
  body: GovernanceBody;
  label: string;
  people: Person[];
}

export interface GovernancePage {
  header: PageHeader;
  manager?: ManagerMessage;
  intro?: Markdown;
  /** Órganos en orden institucional, solo los que tienen personas. */
  groups: GovernanceGroup[];
  seo: Seo;
}

export interface Initiative {
  title: string;
  body?: Markdown;
  /** Puntos clave, junto al texto. */
  highlights: Feature[];
  video?: Video;
  /** Imagen de un producto o campaña relacionada, junto a `link`. */
  badge?: Image;
  link?: Link;
  gallery: Image[];
}

export interface SocialResponsibilityPage {
  header: PageHeader;
  slogan?: string;
  social?: Initiative;
  environmental?: Initiative;
  programs: Feature[];
  seo: Seo;
}

export interface CareersPage {
  header: PageHeader;
  intro?: Markdown;
  benefits: Feature[];
  process: Feature[];
  noOffersText: string;
  seo: Seo;
}

export type JobType = "tiempo-completo" | "medio-tiempo" | "pasantia";

export interface JobOffer {
  id: string;
  slug: string;
  title: string;
  department?: string;
  location?: string;
  agencyName?: string;
  type?: JobType;
  typeLabel?: string;
  description?: Markdown;
  requirements: string[];
  /** ISO `YYYY-MM-DD`. La vigencia se evalúa al renderizar (ver `isJobOpen`). */
  closesAt?: string;
  applyUrl?: string;
}
