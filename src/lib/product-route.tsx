import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  ProductDetail,
  ProductDetailSkeleton,
} from "@/components/sections/products/product-detail";
import { relatedProducts } from "@/lib/products";
import { pageMetadata } from "@/lib/seo/metadata";
import { ogImage } from "@/lib/seo/og-image";
import { withFallback } from "@/lib/strapi/fallback";
import { paramsFrom } from "@/lib/static-params";
import { resolveWhatsapp } from "@/lib/whatsapp";
import { getProductBySlug, getProductSlugs, getProducts } from "@/services/product.service";
import { getSiteSettings } from "@/services/site.service";
import type { ProductKind } from "@/types/domain/product";

/**
 * Las tres rutas `[slug]` de productos (ahorros, créditos, inversiones) son la misma
 * plantilla; cada `page.tsx` solo fija su `kind`. Un slug que no existe da 404.
 */

type Params = Promise<{ slug: string }>;

export const productStaticParams = async (kind: ProductKind) =>
  paramsFrom("slug", await getProductSlugs(kind));

export async function productMetadata(kind: ProductKind, params: Params): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(kind, slug);
  if (!product) return {};
  return pageMetadata({
    title: product.seo.title?.replace(/\s*\|\s*Kullki Wasi$/i, "") ?? product.name,
    description:
      product.seo.description ??
      product.summary ??
      product.tagline ??
      `${product.name} de la Cooperativa Kullki Wasi.`,
    path: product.href,
    image: product.seo.image?.src,
  });
}

/**
 * `params` se lee dentro de `Suspense` (navegación instantánea con Cache Components). Los
 * slugs de `generateStaticParams` salen prerenderizados completos; uno desconocido pinta
 * la 404 dentro del flujo ya iniciado: estado 200 con `noindex` (ver `notFound` en la
 * documentación de Next 16).
 */
export function ProductPage({ kind, params }: { kind: ProductKind; params: Params }) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductContent kind={kind} params={params} />
    </Suspense>
  );
}

async function ProductContent({ kind, params }: { kind: ProductKind; params: Params }) {
  const { slug } = await params;
  const [product, family, settings] = await Promise.all([
    getProductBySlug(kind, slug),
    getProducts(kind),
    withFallback(getSiteSettings, null, "site-settings"),
  ]);
  if (!product) notFound();

  return (
    <ProductDetail
      product={product}
      related={relatedProducts(family, product)}
      whatsapp={resolveWhatsapp(settings?.whatsapp)}
    />
  );
}

const EYEBROW: Record<ProductKind, string> = {
  savings: "Cuenta de ahorro",
  credit: "Crédito",
  investment: "Inversión",
};

/** Imagen social de la ficha: nombre del producto sobre la plantilla de marca. */
export async function productOgImage(kind: ProductKind, params: Params) {
  const { slug } = await params;
  const product = await getProductBySlug(kind, slug).catch(() => null);
  return ogImage({ eyebrow: EYEBROW[kind], title: product?.name ?? "Kullki Wasi" });
}
