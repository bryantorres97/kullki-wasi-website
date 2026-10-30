import type { Document, Image, Markdown, Pagination, Seo } from "./shared";

export type NewsCategory = "noticia" | "comunicado" | "campana" | "evento";

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  href: string;
  excerpt?: string;
  cover?: Image;
  body: Markdown;
  category: NewsCategory;
  categoryLabel: string;
  /** ISO `YYYY-MM-DD`. */
  publishedOn: string;
  pinned: boolean;
  attachments: Document[];
  seo: Seo;
}

export interface NewsPage {
  items: NewsItem[];
  pagination: Pagination;
}
