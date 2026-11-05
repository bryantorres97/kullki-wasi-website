"use client";

import { ChevronDown, ExternalLink, FileText, Search } from "lucide-react";
import { useDeferredValue, useMemo, useState, useSyncExternalStore, type MouseEvent } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { Input } from "@/components/ui/input";
import {
  categoryEntries,
  documentMeta,
  subcategoryYears,
  type DocumentEntry,
} from "@/lib/documents";
import { cn } from "@/lib/utils/cn";
import { normalize } from "@/lib/utils/normalize";
import type { DocumentCategory, DocumentSubcategory } from "@/types/domain/transparency";
import { DocumentFrame, OpenDocumentLink, usePreviewSupport } from "./document-preview";

/** Con menos archivos que esto, un buscador solo estorba. */
const SEARCH_FROM = 7;

const noSubscribe = () => () => {};
/** La URL se lee tras hidratar: el HTML es estático y debe ser igual para todos. */
const useUrlSearch = () =>
  useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => "",
  );

function EntryLink({
  entry,
  label,
  selected,
  onSelect,
  nested,
}: {
  entry: DocumentEntry;
  label: string;
  selected: boolean;
  onSelect: (event: MouseEvent, entry: DocumentEntry) => void;
  nested?: boolean;
}) {
  return (
    <a
      href={entry.document.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-current={selected ? "true" : undefined}
      onClick={(event) => onSelect(event, entry)}
      className={cn(
        "group flex items-center gap-3 rounded-md px-3 py-2.5 transition-colors focus-visible:focus-ring focus-visible:outline-none",
        nested && "ml-4",
        selected ? "bg-brand-600 text-white" : "text-ink hover:bg-brand-50",
      )}
    >
      <FileText
        aria-hidden
        strokeWidth={1.75}
        className={cn("size-5 shrink-0", selected ? "text-white" : "text-brand-600")}
      />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-sm font-semibold">{label}</span>
        <span className={cn("text-caption", selected ? "text-white/85" : "text-ink-muted")}>
          {documentMeta(entry.document)}
        </span>
      </span>
      {/* En móvil cada fila abre el archivo aparte: se avisa antes de tocar. */}
      <ExternalLink aria-hidden className="size-4 shrink-0 text-brand-600 lg:hidden" />
      <span className="sr-only">{NEW_TAB}</span>
    </a>
  );
}

/**
 * Lista de archivos y visor de una categoría. Vale para las tres formas: con un único archivo
 * solo hay visor; con varios, la lista (por año si tienen fecha) a la izquierda. La selección
 * vive en `?doc=` para poder compartir el enlace a un período concreto.
 */
export function DocumentExplorer({ category }: { category: DocumentCategory }) {
  const entries = useMemo(() => categoryEntries(category), [category]);
  const urlKey = new URLSearchParams(useUrlSearch()).get("doc");
  const support = usePreviewSupport();

  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [pickedYear, setPickedYear] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const [query, setQuery] = useState("");
  const deferred = normalize(useDeferredValue(query));

  const current = entries.find((e) => e.key === (pickedKey ?? urlKey)) ?? entries[0];
  const years = subcategoryYears(category.subcategories);
  const year = pickedYear ?? current?.subcategory?.year ?? years[0];

  if (!current) return null;

  const select = (event: MouseEvent, entry: DocumentEntry) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    // Sin visor se sigue el enlace: el archivo se abre en otra pestaña.
    if (support === "no") return;
    event.preventDefault();
    setPickedKey(entry.key);
    window.history.replaceState(null, "", `?doc=${entry.key}`);
  };

  const matches = (entry: DocumentEntry) =>
    normalize(`${entry.subcategory?.title ?? ""} ${entry.document.title}`).includes(deferred);

  const entriesOf = (sub: DocumentSubcategory) => entries.filter((e) => e.subcategory === sub);
  const direct = entries.filter((e) => !e.subcategory && (!deferred || matches(e)));
  const subcategories = category.subcategories.filter((s) =>
    deferred ? entriesOf(s).some(matches) : years.length < 2 || s.year === year,
  );
  const visibleCount =
    direct.length +
    subcategories.reduce(
      (n, s) => n + entriesOf(s).filter((e) => !deferred || matches(e)).length,
      0,
    );

  const viewer = <DocumentFrame document={current.document} className="min-h-0 flex-1" />;
  const heading = current.subcategory
    ? `${current.subcategory.title} · ${category.title}`
    : category.title;
  const panel =
    support === "yes" ? (
      viewer
    ) : (
      <div aria-hidden className="min-h-0 flex-1 animate-pulse bg-surface-100" />
    );

  // Un único archivo: sin lista que recorrer.
  if (entries.length === 1) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 rounded-lg border border-surface-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="font-display text-lg font-bold text-ink">{current.document.title}</h2>
            <p className="text-caption text-ink-muted">{documentMeta(current.document)}</p>
          </div>
          <OpenDocumentLink document={current.document} />
        </div>
        {support !== "no" ? (
          <div className="hidden h-[min(82dvh,60rem)] flex-col overflow-hidden rounded-lg border border-surface-200 lg:flex">
            {panel}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid items-start gap-8",
        support !== "no" && "lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]",
      )}
    >
      <nav aria-label={`Documentos de ${category.title}`} className="flex flex-col gap-4">
        {entries.length >= SEARCH_FROM ? (
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
            />
            <Input
              type="search"
              aria-label={`Buscar en ${category.title}`}
              placeholder="Buscar…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        ) : null}

        {years.length > 1 && !deferred ? (
          <div role="group" aria-label="Año" className="flex flex-wrap gap-2">
            {years.map((y) => (
              <button
                key={y}
                type="button"
                aria-pressed={y === year}
                onClick={() => setPickedYear(y)}
                className={cn(
                  "h-9 rounded-pill px-4 font-display text-sm font-semibold tabular transition-colors focus-visible:focus-ring",
                  y === year
                    ? "bg-brand-900 text-white"
                    : "bg-surface-100 text-ink-muted hover:text-ink",
                )}
              >
                {y}
              </button>
            ))}
          </div>
        ) : null}

        {deferred ? (
          <p role="status" className="text-sm text-ink-muted">
            {visibleCount} {visibleCount === 1 ? "resultado" : "resultados"}
          </p>
        ) : null}

        {visibleCount ? (
          <ul className="flex flex-col gap-1 rounded-lg border border-surface-200 bg-white p-2">
            {direct.map((entry) => (
              <li key={entry.key}>
                <EntryLink
                  entry={entry}
                  label={entry.document.title}
                  selected={support === "yes" && entry.key === current.key}
                  onSelect={select}
                />
              </li>
            ))}
            {subcategories.map((sub) => {
              const subEntries = entriesOf(sub);
              if (subEntries.length === 1) {
                return (
                  <li key={sub.slug}>
                    <EntryLink
                      entry={subEntries[0]!}
                      label={sub.title}
                      selected={support === "yes" && subEntries[0]!.key === current.key}
                      onSelect={select}
                    />
                  </li>
                );
              }
              const open =
                !!deferred ||
                expanded.has(sub.slug) ||
                (support === "yes" && current.subcategory === sub);
              return (
                <li key={sub.slug}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setExpanded((prev) => {
                        const next = new Set(prev);
                        if (!next.delete(sub.slug)) next.add(sub.slug);
                        return next;
                      })
                    }
                    className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-ink transition-colors hover:bg-brand-50 focus-visible:focus-ring focus-visible:outline-none"
                  >
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "size-5 shrink-0 text-brand-600 transition-transform",
                        !open && "-rotate-90",
                      )}
                    />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-display text-sm font-semibold">{sub.title}</span>
                      <span className="text-caption text-ink-muted">
                        {subEntries.length} documentos
                      </span>
                    </span>
                  </button>
                  {open ? (
                    <ul className="flex flex-col gap-1 pt-1">
                      {subEntries
                        .filter((e) => !deferred || matches(e))
                        .map((entry) => (
                          <li key={entry.key}>
                            <EntryLink
                              entry={entry}
                              label={entry.document.title}
                              selected={support === "yes" && entry.key === current.key}
                              onSelect={select}
                              nested
                            />
                          </li>
                        ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-surface-400 p-6 text-ink-muted">
            No encontramos documentos con ese nombre.
          </p>
        )}
      </nav>

      {support !== "no" ? (
        <section
          aria-label={`Vista previa: ${current.document.title}`}
          className="sticky top-24 hidden h-[min(82dvh,60rem)] flex-col overflow-hidden rounded-lg border border-surface-200 bg-white lg:flex"
        >
          <header className="flex items-center justify-between gap-4 border-b border-surface-200 px-5 py-3">
            <div className="flex min-w-0 flex-col">
              <p className="truncate font-display font-bold text-ink">
                {current.document.title === current.subcategory?.title
                  ? heading
                  : current.document.title}
              </p>
              <p className="truncate text-caption text-ink-muted">
                {documentMeta(current.document)}
              </p>
            </div>
            <OpenDocumentLink document={current.document} />
          </header>
          {panel}
        </section>
      ) : null}
    </div>
  );
}
