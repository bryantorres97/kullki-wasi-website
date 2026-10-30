import { FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader, PageHeaderSkeleton } from "@/components/layout/page-header";
import { DocumentTable } from "@/components/sections/transparency/document-table";
import { pageMetadata } from "@/lib/seo/metadata";
import { paramsFrom } from "@/lib/static-params";
import { withFallback } from "@/lib/strapi/fallback";
import {
  getDocumentCategoryBySlug,
  getDocumentCategorySlugs,
} from "@/services/transparency.service";

const loadCategory = (slug: string) =>
  withFallback(() => getDocumentCategoryBySlug(slug), null, `categoría ${slug}`);

export async function generateStaticParams() {
  return paramsFrom("categoria", await withFallback(getDocumentCategorySlugs, [], "categorías"));
}

export async function generateMetadata({
  params,
}: PageProps<"/transparencia/[categoria]">): Promise<Metadata> {
  const { categoria } = await params;
  const category = await loadCategory(categoria);
  if (!category) return { title: "Documento no encontrado", robots: { index: false } };
  return pageMetadata({
    title: `${category.title} · Transparencia`,
    description:
      category.description ??
      `${category.title} de la Cooperativa de Ahorro y Crédito Kullki Wasi.`,
    path: category.href,
  });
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
  const category = await loadCategory(categoria);
  if (!category) notFound();

  return (
    <>
      <PageHeader
        header={{
          title: category.title,
          intro: category.description,
          eyebrow: "Transparencia",
          links: [],
        }}
        crumbs={[
          { name: "Transparencia", path: "/transparencia" },
          { name: category.title, path: category.href },
        ]}
        variant="plain"
      />
      <section className="shell py-12 lg:py-16">
        {category.periods.length ? (
          <DocumentTable periods={category.periods} title={category.title} />
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-surface-400 p-8">
            <FolderOpen aria-hidden className="size-8 text-brand-600" />
            <p className="text-ink">Aún no hay documentos publicados en esta categoría.</p>
            <Link
              href="/transparencia"
              className="font-semibold text-brand-700 underline underline-offset-4"
            >
              Ver otras categorías
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
