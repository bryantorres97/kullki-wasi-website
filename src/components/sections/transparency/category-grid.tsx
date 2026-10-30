import { ArrowRight, FileText } from "lucide-react";
import Link from "next/link";
import { IconBadge } from "@/components/brand/icon-badge";
import { resolveIcon } from "@/lib/icons";
import type { DocumentCategory } from "@/types/domain/transparency";

/** Número de documentos publicados en todos los períodos. */
export const documentCount = (category: DocumentCategory) =>
  category.periods.reduce((n, p) => n + p.documents.length, 0);

/** Tarjetas de categorías de transparencia: icono, título, nº de documentos y de períodos. */
export function CategoryGrid({ categories }: { categories: readonly DocumentCategory[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((c) => {
        const count = documentCount(c);
        return (
          <li key={c.id}>
            <Link
              href={c.href}
              className="group flex h-full flex-col gap-4 rounded-lg border border-surface-200 bg-white p-6 transition-[transform,box-shadow,border-color] duration-300 ease-out-soft hover:-translate-y-1 hover:border-brand-300 hover:shadow-card focus-visible:focus-ring"
            >
              <IconBadge icon={resolveIcon(c.icon, FileText)} size="sm" />
              <span className="font-display text-lg font-bold text-ink group-hover:text-brand-700">
                {c.title}
              </span>
              {c.description ? (
                <span className="text-sm text-ink-muted">{c.description}</span>
              ) : null}
              <span className="mt-auto flex items-center justify-between gap-3 border-t border-surface-200 pt-4 text-caption text-ink-muted">
                <span>
                  {count
                    ? `${count} ${count === 1 ? "documento" : "documentos"} · ${c.periods.length} ${c.periods.length === 1 ? "período" : "períodos"}`
                    : "Publicación en preparación"}
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 text-brand-600 transition-transform group-hover:translate-x-1"
                />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
