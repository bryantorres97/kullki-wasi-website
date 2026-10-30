import { newsHref } from "@/config/routes";
import { optionalText, text } from "@/lib/strapi/nullable";
import { toImage } from "@/lib/strapi/media";
import type { StrapiNewsArticle } from "@/lib/strapi/schemas/news.schema";
import type { NewsCategory, NewsItem } from "@/types/domain/news";
import { mapAttachments, mapSeo } from "./shared.mapper";

export const NEWS_CATEGORY_LABELS: Record<NewsCategory, string> = {
  noticia: "Noticia",
  comunicado: "Comunicado",
  campana: "Campaña",
  evento: "Evento",
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

/**
 * Una noticia sin fecha de publicación válida se data con `publishedAt` de Strapi (cuándo
 * se publicó en el panel): ordenar y mostrar "sin fecha" sería peor que una fecha aproximada.
 */
export function mapNewsArticle(raw: StrapiNewsArticle): NewsItem {
  const title = text(raw.title, "Noticia");
  const slug = text(raw.slug, raw.documentId);
  const category = raw.category ?? "noticia";
  const publishedAt = typeof raw.publishedAt === "string" ? raw.publishedAt : undefined;
  const date = [raw.publishedOn, publishedAt].find((d) => d && ISO_DATE.test(d));
  return {
    id: raw.documentId,
    slug,
    title,
    href: newsHref(slug),
    excerpt: optionalText(raw.excerpt),
    cover: toImage(raw.cover, title),
    body: text(raw.body),
    category,
    categoryLabel: NEWS_CATEGORY_LABELS[category],
    publishedOn: date ? date.slice(0, 10) : "1970-01-01",
    pinned: raw.pinned === true,
    attachments: mapAttachments(raw.attachments),
    seo: mapSeo(raw.seo),
  };
}
