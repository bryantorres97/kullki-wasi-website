"use client";

import { ArrowRight, CalendarClock, Eye, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { Input } from "@/components/ui/input";
import {
  directDocument,
  documentCount,
  documentMeta,
  entryHref,
  searchDocuments,
  subcategoryCountLabel,
} from "@/lib/documents";
import { cn } from "@/lib/utils/cn";
import type { DocumentCategory } from "@/types/domain/transparency";
import { DocumentLink } from "./document-link";

const CARD =
  "group flex h-full flex-col gap-4 rounded-lg border border-surface-200 bg-white p-6 text-left transition-[transform,box-shadow,border-color] duration-300 ease-out-soft hover:-translate-y-1 hover:border-brand-300 hover:shadow-card focus-visible:focus-ring";

function CardBody({ category }: { category: DocumentCategory }) {
  return (
    <>
      <Illustration
        name={illustrationFor(category.icon, "document")}
        className="size-16 transition-transform duration-300 ease-out-soft group-hover:-rotate-3"
      />
      <span className="font-display text-lg font-bold text-ink group-hover:text-brand-700">
        {category.title}
      </span>
      {category.description ? (
        <span className="text-sm text-ink-muted">{category.description}</span>
      ) : null}
    </>
  );
}

function CardFooter({ label, direct }: { label: string; direct?: boolean }) {
  const Icon = direct ? Eye : ArrowRight;
  return (
    <span className="mt-auto flex items-center justify-between gap-3 border-t border-surface-200 pt-4 text-caption text-ink-muted">
      <span>{label}</span>
      <Icon
        aria-hidden
        className="size-4 shrink-0 text-brand-600 transition-transform group-hover:translate-x-1"
      />
    </span>
  );
}

function CategoryCard({ category }: { category: DocumentCategory }) {
  const direct = directDocument(category);
  if (direct) {
    return (
      <DocumentLink document={direct} className={CARD}>
        <CardBody category={category} />
        <CardFooter label={documentMeta(direct)} direct />
      </DocumentLink>
    );
  }

  // Sin archivos no hay nada que abrir: un enlace llevaría a una página vacía.
  const count = documentCount(category);
  if (!count) {
    return (
      <div className="flex h-full flex-col gap-4 rounded-lg border border-dashed border-surface-400 p-6">
        <CardBody category={category} />
        <span className="mt-auto flex items-center gap-2 border-t border-surface-200 pt-4 text-caption text-ink-muted">
          <CalendarClock aria-hidden className="size-4" />
          Publicación en preparación
        </span>
      </div>
    );
  }

  const parts = [
    category.subcategories.length ? subcategoryCountLabel(category.subcategories) : null,
    `${count} ${count === 1 ? "documento" : "documentos"}`,
  ];
  return (
    <Link href={category.href} className={CARD}>
      <CardBody category={category} />
      <CardFooter label={parts.filter(Boolean).join(" · ")} />
    </Link>
  );
}

/** Tarjetas de categorías con un buscador que recorre todos sus documentos. */
export function DocumentLibrary({
  categories,
  searchLabel,
}: {
  categories: readonly DocumentCategory[];
  searchLabel: string;
}) {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const searching = deferred.trim().length > 0;
  const hits = searching ? searchDocuments(categories, deferred) : [];

  return (
    <div className="flex flex-col gap-8">
      <div className="relative max-w-xl">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
        />
        <Input
          type="search"
          aria-label={searchLabel}
          placeholder="Buscar un documento o período…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-white pl-10"
        />
      </div>

      <p role="status" className={cn("text-sm text-ink-muted", !searching && "sr-only")}>
        {searching
          ? `${hits.length} ${hits.length === 1 ? "resultado" : "resultados"} para «${deferred.trim()}»`
          : ""}
      </p>

      {searching ? (
        hits.length ? (
          <ul className="flex flex-col divide-y divide-surface-200 rounded-lg border border-surface-200 bg-white">
            {hits.map(({ category, entry }) => (
              <li key={`${category.id}-${entry.key}`}>
                <Link
                  href={entryHref(category, entry)}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-50 focus-visible:focus-ring focus-visible:outline-none"
                >
                  <FileText
                    aria-hidden
                    className="size-5 shrink-0 text-brand-600"
                    strokeWidth={1.75}
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="font-display font-semibold text-ink group-hover:text-brand-700">
                      {entry.document.title}
                    </span>
                    <span className="text-caption text-ink-muted">
                      {[category.title, entry.subcategory?.title, documentMeta(entry.document)]
                        .filter(
                          (part, i, all) =>
                            part && all.indexOf(part) === i && part !== entry.document.title,
                        )
                        .join(" · ")}
                    </span>
                  </span>
                  <ArrowRight aria-hidden className="size-4 shrink-0 text-brand-600" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-surface-400 bg-white p-6 text-ink-muted">
            No encontramos documentos con esas palabras. Prueba con otra o revisa las categorías.
          </p>
        )
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li key={category.id}>
              <CategoryCard category={category} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
