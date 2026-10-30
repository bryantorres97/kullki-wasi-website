import { z } from "zod";
import {
  bool,
  date,
  entry,
  list,
  markdown,
  opt,
  str,
  strapiAttachment,
  strapiMedia,
  strapiSeo,
} from "./primitives";

export const newsCategories = ["noticia", "comunicado", "campana", "evento"] as const;

/** Content type `api::news.news-article`, ruta `/api/news`. */
export const newsArticleSchema = z.looseObject({
  ...entry,
  title: str,
  slug: str,
  excerpt: str,
  cover: opt(strapiMedia),
  body: markdown,
  category: opt(z.enum(newsCategories)),
  publishedOn: date,
  pinned: bool,
  attachments: list(strapiAttachment),
  seo: opt(strapiSeo),
});

export type StrapiNewsArticle = z.infer<typeof newsArticleSchema>;
