import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { getStrapiData } from "@/lib/strapi/client";
import { ATTACHMENT, MEDIA, SEO, endpoint } from "@/lib/strapi/query";
import { collectionMeta } from "@/lib/strapi/schemas/primitives";
import { newsArticleSchema } from "@/lib/strapi/schemas/news.schema";
import { mapNewsArticle } from "@/mappers/news.mapper";
import { mapPagination } from "@/mappers/shared.mapper";
import type { NewsCategory, NewsItem, NewsPage } from "@/types/domain/news";

/** Listados: sin cuerpo ni adjuntos, que solo usa el detalle. */
export const NEWS_LIST_POPULATE = { cover: MEDIA };
export const NEWS_DETAIL_POPULATE = { cover: MEDIA, attachments: ATTACHMENT, seo: SEO };

export const NEWS_PAGE_SIZE = 12;

/** Fijadas primero; después, la más reciente. */
const SORT = ["pinned:desc", "publishedOn:desc", "id:desc"];

export async function getNews({
  page = 1,
  category,
}: { page?: number; category?: NewsCategory } = {}): Promise<NewsPage> {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  const { data, meta } = await getStrapiData(
    endpoint("/api/news", {
      filters: category ? { category: { $eq: category } } : {},
      sort: SORT,
      pagination: { page: Math.max(1, Math.floor(page)), pageSize: NEWS_PAGE_SIZE },
      populate: NEWS_LIST_POPULATE,
    }),
    { schema: z.array(newsArticleSchema) },
  );
  const pagination = collectionMeta.safeParse(meta);
  return {
    items: data.map(mapNewsArticle),
    pagination: mapPagination(
      pagination.success ? pagination.data.pagination : null,
      NEWS_PAGE_SIZE,
    ),
  };
}

/** Las más recientes, sin tener en cuenta las fijadas (portada). */
export async function getLatestNews(limit = 3): Promise<NewsItem[]> {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/news", {
      sort: ["publishedOn:desc", "id:desc"],
      pagination: { limit },
      populate: NEWS_LIST_POPULATE,
    }),
    { schema: z.array(newsArticleSchema) },
  );
  return data.map(mapNewsArticle);
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  "use cache";
  cacheTag("news", `news:${slug}`);
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/news", {
      filters: { slug: { $eq: slug } },
      pagination: { limit: 1 },
      populate: NEWS_DETAIL_POPULATE,
    }),
    { schema: z.array(newsArticleSchema) },
  );
  return data[0] ? mapNewsArticle(data[0]) : null;
}

/**
 * Slugs para `generateStaticParams`: las 100 más recientes se prerenderizan; las
 * anteriores se generan en la primera visita y quedan cacheadas.
 */
export async function getNewsSlugs(limit = 100): Promise<string[]> {
  "use cache";
  cacheTag("news");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/news", {
      fields: ["slug"],
      sort: ["publishedOn:desc", "id:desc"],
      pagination: { limit },
    }),
    { schema: z.array(z.looseObject({ slug: z.string().nullish() })) },
  );
  return data.flatMap((n) => (n.slug ? [n.slug] : []));
}
