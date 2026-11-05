import { FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DOCUMENT_SECTION_BASE } from "@/config/routes";
import { documentCount } from "@/lib/documents";
import { loadDocumentCategories } from "@/lib/institutional-pages";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { getDocumentCategoryBySlug } from "@/services/transparency.service";
import type { DocumentSection } from "@/types/domain/transparency";
import { DocumentExplorer } from "./document-explorer";

const SECTIONS: Record<
  DocumentSection,
  { label: string; crumbs: { name: string; path: string }[] }
> = {
  transparencia: {
    label: "Transparencia",
    crumbs: [{ name: "Transparencia", path: DOCUMENT_SECTION_BASE.transparencia }],
  },
  gobernanza: {
    label: "Gobernanza",
    crumbs: [
      { name: "Nosotros", path: "/nosotros" },
      { name: "Gobernanza", path: DOCUMENT_SECTION_BASE.gobernanza },
    ],
  },
};

/** Una categoría solo existe en su sección: `/transparencia/organigrama-…` no debe servirse. */
async function loadCategory(slug: string, section: DocumentSection) {
  const category = await withFallback(
    () => getDocumentCategoryBySlug(slug),
    null,
    `categoría ${slug}`,
  );
  return category?.section === section ? category : null;
}

export async function documentCategoryMetadata(
  slug: string,
  section: DocumentSection,
): Promise<Metadata> {
  const category = await loadCategory(slug, section);
  if (!category) return { title: "Documento no encontrado", robots: { index: false } };
  return pageMetadata({
    title: `${category.title} · ${SECTIONS[section].label}`,
    description:
      category.description ??
      `${category.title} de la Cooperativa de Ahorro y Crédito Kullki Wasi.`,
    path: category.href,
  });
}

/** Página de una categoría, común a Transparencia y Gobernanza. */
export async function DocumentCategoryPage({
  slug,
  section,
}: {
  slug: string;
  section: DocumentSection;
}) {
  const [category, all] = await Promise.all([
    loadCategory(slug, section),
    loadDocumentCategories(section),
  ]);
  if (!category) notFound();

  const { label, crumbs } = SECTIONS[section];
  const others = all.filter((c) => c.id !== category.id && documentCount(c) > 0);

  return (
    <>
      <PageHeader
        header={{ title: category.title, intro: category.description, eyebrow: label, links: [] }}
        crumbs={[...crumbs, { name: category.title, path: category.href }]}
        variant="plain"
      />
      <section className="shell py-10 lg:py-14">
        {documentCount(category) ? (
          <DocumentExplorer category={category} />
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-surface-400 p-8">
            <FolderOpen aria-hidden className="size-8 text-brand-600" />
            <p className="text-ink">Aún no hay documentos publicados en esta categoría.</p>
          </div>
        )}
      </section>
      {others.length ? (
        <nav
          aria-label={`Otras categorías de ${label}`}
          className="shell flex flex-col gap-3 pb-14 lg:pb-20"
        >
          <p className="font-display text-sm font-semibold text-ink-muted">
            También puedes consultar
          </p>
          <ul className="flex flex-wrap gap-2">
            {others.map((c) => (
              <li key={c.id}>
                <Link
                  href={c.href}
                  className="inline-flex h-10 items-center rounded-pill border border-surface-300 px-4 font-display text-sm font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-50 focus-visible:focus-ring"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </>
  );
}
