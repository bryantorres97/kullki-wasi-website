"use client";

import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";

export interface QuickSearchItem {
  name: string;
  href: string;
  /** «Crédito», «Ahorro»… para distinguir nombres parecidos. */
  kind: string;
}

/** Sin tildes ni mayúsculas: «credito» encuentra «Crédito». */
export const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

export function filterItems(items: QuickSearchItem[], query: string, limit = 6): QuickSearchItem[] {
  const q = normalize(query);
  if (!q) return items.slice(0, limit);
  return items.filter((item) => normalize(`${item.name} ${item.kind}`).includes(q)).slice(0, limit);
}

/**
 * Buscador de productos de la página 404: filtra en el cliente una lista corta que llega ya
 * resuelta del servidor. Los resultados son enlaces normales, así que funciona con teclado y
 * lector de pantalla sin lógica de combobox.
 */
export function ProductQuickSearch({ items }: { items: QuickSearchItem[] }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const results = useMemo(() => filterItems(items, query), [items, query]);

  return (
    <search className="flex w-full max-w-lg flex-col gap-3">
      <label htmlFor={id} className="font-display font-semibold text-ink">
        ¿Buscabas un producto?
      </label>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted"
        />
        <Input
          id={id}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ej.: microcrédito, plazo fijo, ahorro"
          autoComplete="off"
          className="pl-12"
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {query ? `${results.length} resultados` : ""}
      </p>
      {results.length ? (
        <ul className="flex flex-col divide-y divide-surface-200 rounded-md border border-surface-200 bg-white">
          {results.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex items-center justify-between gap-4 px-4 py-3 transition-colors hover:bg-brand-50 focus-visible:focus-ring"
              >
                <span className="flex flex-col">
                  <span className="font-semibold text-ink">{item.name}</span>
                  <span className="text-caption text-ink-muted">{item.kind}</span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-4 text-brand-600 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : query ? (
        <p className="text-sm text-ink-muted">
          No encontramos «{query}». Revisa{" "}
          <Link
            href="/productos"
            className="font-semibold text-brand-600 underline underline-offset-4"
          >
            todos los productos
          </Link>
          .
        </p>
      ) : null}
    </search>
  );
}
