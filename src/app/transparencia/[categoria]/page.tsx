import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeaderSkeleton } from "@/components/layout/page-header";
import {
  DocumentCategoryPage,
  documentCategoryMetadata,
} from "@/components/sections/documents/document-category-page";
import { paramsFrom } from "@/lib/static-params";
import { withFallback } from "@/lib/strapi/fallback";
import { getDocumentCategorySlugs } from "@/services/transparency.service";

export async function generateStaticParams() {
  return paramsFrom(
    "categoria",
    await withFallback(() => getDocumentCategorySlugs("transparencia"), [], "categorías"),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/transparencia/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  return documentCategoryMetadata(categoria, "transparencia");
}

export default function CategoryPage({ params }: PageProps<"/transparencia/[categoria]">) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <Category params={params} />
    </Suspense>
  );
}

async function Category({ params }: Pick<PageProps<"/transparencia/[categoria]">, "params">) {
  const { categoria } = await params;
  return <DocumentCategoryPage slug={categoria} section="transparencia" />;
}
