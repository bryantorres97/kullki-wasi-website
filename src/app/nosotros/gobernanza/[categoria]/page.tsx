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
    await withFallback(() => getDocumentCategorySlugs("gobernanza"), [], "categorías"),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/nosotros/gobernanza/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  return documentCategoryMetadata(categoria, "gobernanza");
}

export default function GovernanceCategoryPage({
  params,
}: PageProps<"/nosotros/gobernanza/[categoria]">) {
  return (
    <Suspense fallback={<PageHeaderSkeleton />}>
      <Category params={params} />
    </Suspense>
  );
}

async function Category({ params }: Pick<PageProps<"/nosotros/gobernanza/[categoria]">, "params">) {
  const { categoria } = await params;
  return <DocumentCategoryPage slug={categoria} section="gobernanza" />;
}
