import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { RESERVED_TRANSPARENCY_SLUGS } from "@/config/routes";
import { getStrapiData } from "@/lib/strapi/client";
import { ATTACHMENT, MEDIA, PAGE_HEADER, SEO, STAT, endpoint, nested } from "@/lib/strapi/query";
import {
  documentCategorySchema,
  rateSheetSchema,
  transparencyPageSchema,
} from "@/lib/strapi/schemas/transparency.schema";
import { compact } from "@/mappers/shared.mapper";
import {
  mapDocumentCategory,
  mapRateSheet,
  mapTransparencyPage,
} from "@/mappers/transparency.mapper";
import type {
  DocumentCategory,
  DocumentSection,
  RateSheet,
  TransparencyPage,
} from "@/types/domain/transparency";

export const TRANSPARENCY_POPULATE = { header: PAGE_HEADER, indicators: STAT, seo: SEO };

export async function getTransparencyPage(): Promise<TransparencyPage> {
  "use cache";
  cacheTag("transparency-page");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/transparency-page", { populate: TRANSPARENCY_POPULATE }),
    { schema: transparencyPageSchema },
  );
  return mapTransparencyPage(data);
}

export const DOCUMENT_CATEGORY_POPULATE = {
  documents: ATTACHMENT,
  subcategories: nested({ documents: ATTACHMENT }),
};

const categoryList = (filters: Record<string, unknown>) =>
  endpoint("/api/document-categories", {
    filters,
    sort: ["order:asc", "title:asc"],
    pagination: { limit: 100 },
    populate: DOCUMENT_CATEGORY_POPULATE,
  });

export async function getDocumentCategories(): Promise<DocumentCategory[]> {
  "use cache";
  cacheTag("document-categories");
  cacheLife("hours");
  const { data } = await getStrapiData(categoryList({}), {
    schema: z.array(documentCategorySchema),
  });
  return data.map(mapDocumentCategory);
}

export async function getDocumentCategoryBySlug(slug: string): Promise<DocumentCategory | null> {
  "use cache";
  cacheTag("document-categories", `document-category:${slug}`);
  cacheLife("hours");
  const { data } = await getStrapiData(categoryList({ slug: { $eq: slug } }), {
    schema: z.array(documentCategorySchema),
  });
  return data[0] ? mapDocumentCategory(data[0]) : null;
}

/**
 * Para `generateStaticParams` de `[categoria]`. En Transparencia excluye los slugs que chocan
 * con rutas estáticas (`tasas-y-tarifas`): esa categoría se muestra dentro de la página
 * estática, no en la dinámica.
 */
export async function getDocumentCategorySlugs(
  section: DocumentSection = "transparencia",
): Promise<string[]> {
  return (await getDocumentCategories())
    .filter((c) => c.section === section)
    .map((c) => c.slug)
    .filter((slug) => section !== "transparencia" || !RESERVED_TRANSPARENCY_SLUGS.has(slug));
}

export const RATE_SHEET_POPULATE = { file: MEDIA };

/** Vigentes primero (la más reciente de cada tipo es la que rige). */
export async function getRateSheets(): Promise<RateSheet[]> {
  "use cache";
  cacheTag("rate-sheets");
  cacheLife("hours");
  const { data } = await getStrapiData(
    endpoint("/api/rate-sheets", {
      sort: ["effectiveFrom:desc", "title:asc"],
      pagination: { limit: 100 },
      populate: RATE_SHEET_POPULATE,
    }),
    { schema: z.array(rateSheetSchema) },
  );
  return compact(data, mapRateSheet);
}
