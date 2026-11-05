import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { getStrapiData } from "@/lib/strapi/client";
import {
  CTA_BAND,
  FAQ_ITEM,
  FEATURE,
  LINK,
  LIST_ITEM,
  MEDIA,
  PAGE_HEADER,
  PLAIN,
  SEO,
  endpoint,
  nested,
  type Populate,
} from "@/lib/strapi/query";
import {
  categoryPageSchema,
  productSchema,
  serviceSchema,
} from "@/lib/strapi/schemas/product.schema";
import { compact } from "@/mappers/shared.mapper";
import { mapCategoryPage, mapProduct, mapService } from "@/mappers/product.mapper";
import type { CategoryPage, Product, ProductKind, Service } from "@/types/domain/product";

export type CategoryKind = "savings" | "credits" | "investments" | "services";

/**
 * Populate por página. No se puede usar uno común: Strapi 5 responde 400 si se puebla un
 * campo que el content type no tiene.
 */
export const CATEGORY_PAGES: Record<
  CategoryKind,
  { path: string; title: string; populate: Record<string, Populate> }
> = {
  savings: {
    path: "/api/savings-page",
    title: "Ahorros",
    populate: { header: PAGE_HEADER, faq: FAQ_ITEM, ctaBand: CTA_BAND, seo: SEO },
  },
  credits: {
    path: "/api/credits-page",
    title: "Créditos",
    populate: {
      header: PAGE_HEADER,
      processSteps: FEATURE,
      faq: FAQ_ITEM,
      ctaBand: CTA_BAND,
      seo: SEO,
    },
  },
  investments: {
    path: "/api/investments-page",
    title: "Inversiones",
    populate: { header: PAGE_HEADER, benefits: FEATURE, faq: FAQ_ITEM, seo: SEO },
  },
  services: {
    path: "/api/services-page",
    title: "Servicios",
    populate: { header: PAGE_HEADER, faq: FAQ_ITEM, seo: SEO },
  },
};

export async function getCategoryPage(kind: CategoryKind): Promise<CategoryPage> {
  "use cache";
  cacheTag(`${kind}-page`);
  cacheLife("hours");
  const { path, title, populate } = CATEGORY_PAGES[kind];
  const { data } = await getStrapiData(endpoint(path, { populate }), {
    schema: categoryPageSchema,
  });
  return mapCategoryPage(data, title);
}

// ───────────────────────────── Productos ─────────────────────────────

export const PRODUCT_POPULATE = {
  cover: MEDIA,
  logo: MEDIA,
  facts: PLAIN,
  benefits: LIST_ITEM,
  requirements: nested({ items: LIST_ITEM }),
  conditions: LIST_ITEM,
  creditTerms: PLAIN,
  savingsTerms: PLAIN,
  faq: FAQ_ITEM,
  seo: SEO,
};

const SORT = ["order:asc", "name:asc"];
/** Muy por encima del catálogo real (~12); evita la paginación por defecto de 25. */
const LIMIT = 100;

const productList = (filters: Record<string, unknown>) =>
  endpoint("/api/products", {
    filters,
    sort: SORT,
    pagination: { limit: LIMIT },
    populate: PRODUCT_POPULATE,
  });

/** Todos los productos, o los de una familia. */
export async function getProducts(kind?: ProductKind): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const { data } = await getStrapiData(productList(kind ? { kind: { $eq: kind } } : {}), {
    schema: z.array(productSchema),
  });
  return compact(data, mapProduct);
}

/** `null` si no existe o no es de esa familia: la página responde 404. */
export async function getProductBySlug(kind: ProductKind, slug: string): Promise<Product | null> {
  "use cache";
  cacheTag("products", `product:${slug}`);
  cacheLife("hours");
  const { data } = await getStrapiData(productList({ kind: { $eq: kind }, slug: { $eq: slug } }), {
    schema: z.array(productSchema),
  });
  return data[0] ? mapProduct(data[0]) : null;
}

/** Para `generateStaticParams`. */
export async function getProductSlugs(kind: ProductKind): Promise<string[]> {
  return (await getProducts(kind)).map((p) => p.slug);
}

// ───────────────────────────── Servicios ─────────────────────────────

export const SERVICE_POPULATE = {
  logo: MEDIA,
  cover: MEDIA,
  partners: MEDIA,
  steps: FEATURE,
  links: LINK,
  seo: SEO,
};

const serviceList = (filters: Record<string, unknown>) =>
  endpoint("/api/services", {
    filters,
    sort: SORT,
    pagination: { limit: LIMIT },
    populate: SERVICE_POPULATE,
  });

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheTag("services");
  cacheLife("hours");
  const { data } = await getStrapiData(serviceList({}), { schema: z.array(serviceSchema) });
  return data.map(mapService);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  "use cache";
  cacheTag("services", `service:${slug}`);
  cacheLife("hours");
  const { data } = await getStrapiData(serviceList({ slug: { $eq: slug } }), {
    schema: z.array(serviceSchema),
  });
  return data[0] ? mapService(data[0]) : null;
}

/** Para `generateStaticParams`. */
export async function getServiceSlugs(): Promise<string[]> {
  return (await getServices()).map((s) => s.slug);
}
