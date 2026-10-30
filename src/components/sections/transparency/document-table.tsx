"use client";

import { Download, ExternalLink, Search } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { DocumentLink, documentKind } from "@/components/sections/institutional/document-list";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import type { Document } from "@/types/domain/shared";
import type { DocumentPeriod } from "@/types/domain/transparency";

/** Más períodos que esto no caben como píldoras: se usa un selector. */
const MAX_PILLS = 6;

/** Sin tildes ni mayúsculas, para que «auditoria» encuentre «Auditoría». */
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();

/**
 * Documentos de una categoría por período, con búsqueda local. Al buscar se recorren todos
 * los períodos (quien busca «balance de marzo» no sabe en qué año está); sin búsqueda se
 * muestra el período elegido.
 */
export function DocumentTable({
  periods,
  title,
}: {
  periods: readonly DocumentPeriod[];
  title: string;
}) {
  const [period, setPeriod] = useState(periods[0]?.label ?? "");
  const [query, setQuery] = useState("");
  const deferred = normalize(useDeferredValue(query));

  const rows: (Document & { period: string })[] = deferred
    ? periods.flatMap((p) =>
        p.documents
          .filter((d) => normalize(d.title).includes(deferred))
          .map((d) => ({ ...d, period: p.label })),
      )
    : (periods.find((p) => p.label === period)?.documents ?? []).map((d) => ({ ...d, period }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {periods.length > MAX_PILLS ? (
          <Select
            aria-label="Período"
            value={period}
            onValueChange={setPeriod}
            options={periods.map((p) => ({ value: p.label, label: p.label }))}
            className="md:w-56"
          />
        ) : (
          <div role="group" aria-label="Período" className="flex flex-wrap gap-2">
            {periods.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={!deferred && p.label === period}
                onClick={() => {
                  setPeriod(p.label);
                  setQuery("");
                }}
                className={cn(
                  "h-10 rounded-pill px-5 font-display text-sm font-semibold transition-colors focus-visible:focus-ring",
                  !deferred && p.label === period
                    ? "bg-brand-600 text-white"
                    : "bg-surface-100 text-ink-muted hover:text-ink",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        )}
        <div className="relative md:w-80">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
          />
          <Input
            type="search"
            aria-label={`Buscar en ${title}`}
            placeholder="Buscar documento…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <p role="status" className="text-sm text-ink-muted">
        {deferred
          ? `${rows.length} ${rows.length === 1 ? "resultado" : "resultados"} para «${query.trim()}»`
          : `${rows.length} ${rows.length === 1 ? "documento" : "documentos"} en ${period}`}
      </p>

      {rows.length ? (
        <>
          <table className="hidden w-full border-collapse overflow-hidden rounded-lg border border-surface-200 bg-white text-sm md:table">
            <caption className="sr-only">{`${title}${deferred ? "" : ` · ${period}`}`}</caption>
            <thead className="bg-brand-50 text-brand-700">
              <tr>
                {["Documento", "Período", "Fecha", "Formato", ""].map((h, i) => (
                  <th
                    key={i}
                    scope="col"
                    className="px-4 py-3 text-left font-display text-xs font-semibold tracking-wider uppercase"
                  >
                    {h || <span className="sr-only">Descargar</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => {
                const Action = d.external ? ExternalLink : Download;
                return (
                  <tr
                    key={`${d.period}-${d.href}`}
                    className="border-t border-surface-200 hover:bg-brand-50/50"
                  >
                    <th scope="row" className="px-4 py-3 text-left font-semibold text-ink">
                      {d.title}
                    </th>
                    <td className="px-4 py-3 whitespace-nowrap text-ink-muted">{d.period}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink-muted tabular">
                      {d.date ? <time dateTime={d.date}>{formatDate(d.date)}</time> : "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{documentKind(d)}</td>
                    <td className="px-4 py-2 text-right">
                      <a
                        aria-label={`${d.external ? "Abrir" : "Descargar"} ${d.title}${NEW_TAB}`}
                        href={d.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-pill bg-brand-600 px-4 py-2 font-display text-sm font-semibold text-white hover:bg-brand-700 focus-visible:focus-ring"
                      >
                        <Action aria-hidden className="size-4" />
                        {d.external ? "Abrir" : "Descargar"}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <ul className="flex flex-col divide-y divide-surface-200 rounded-lg border border-surface-200 bg-white md:hidden">
            {rows.map((d) => (
              <li key={`${d.period}-${d.href}`}>
                <DocumentLink doc={d} />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="rounded-lg border border-dashed border-surface-400 p-6 text-ink-muted">
          No encontramos documentos con ese nombre. Prueba con otra palabra o elige un período.
        </p>
      )}
    </div>
  );
}
