"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { normalize } from "@/lib/utils/normalize";

export interface FaqExplorerGroup {
  title: string;
  slug: string;
  items: {
    question: string;
    /** Respuesta en texto plano, para buscar. */
    text: string;
    /** Respuesta ya pintada en el servidor. */
    answer: ReactNode;
  }[];
}

/**
 * Preguntas por tema con buscador. Usa `<details>`: la respuesta está siempre en el HTML, así
 * que «Buscar en la página» y los buscadores la encuentran aunque esté plegada.
 */
export function FaqExplorer({ groups }: { groups: FaqExplorerGroup[] }) {
  const [query, setQuery] = useState("");
  const searching = query.trim() !== "";
  const visible = useMemo(() => {
    const words = normalize(query).split(/\s+/).filter(Boolean);
    if (words.length === 0) return groups;
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const haystack = normalize(`${group.title} ${item.question} ${item.text}`);
          return words.every((word) => haystack.includes(word));
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, query]);
  const count = visible.reduce((total, group) => total + group.items.length, 0);

  return (
    <div className="flex flex-col gap-12">
      <search className="flex flex-col gap-6">
        <Field label="Busca tu pregunta" className="max-w-xl">
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Por ejemplo: abrir una cuenta"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            suffix={<Search aria-hidden className="size-5" />}
          />
        </Field>
        <p role="status" className="sr-only">
          {searching
            ? `${count} ${count === 1 ? "pregunta encontrada" : "preguntas encontradas"}`
            : ""}
        </p>
        {!searching && groups.length > 1 ? (
          <nav aria-label="Temas">
            <ul className="flex flex-wrap gap-2">
              {groups.map((group) => (
                <li key={group.slug}>
                  <a
                    href={`#${group.slug}`}
                    className="inline-flex min-h-12 items-center rounded-pill border border-surface-400 px-5 font-display text-sm font-semibold text-ink hover:border-brand-600 hover:text-brand-700 focus-visible:focus-ring"
                  >
                    {group.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </search>

      {visible.map((group) => (
        <section
          key={group.slug}
          id={group.slug}
          aria-labelledby={`${group.slug}-titulo`}
          className="flex scroll-mt-28 flex-col gap-4"
        >
          <h2 id={`${group.slug}-titulo`} className="font-display text-display-sm text-ink">
            {group.title}
          </h2>
          <div className="border-t border-surface-200">
            {group.items.map((item) => (
              <details key={item.question} className="group border-b border-surface-200">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-semibold text-ink hover:text-brand-700 focus-visible:focus-ring [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span
                    aria-hidden
                    className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 group-open:bg-accent-500 group-open:text-ink"
                  >
                    <span className="absolute h-0.5 w-3.5 rounded-full bg-current" />
                    <span className="absolute h-3.5 w-0.5 rounded-full bg-current group-open:hidden" />
                  </span>
                </summary>
                <div className="pb-6">{item.answer}</div>
              </details>
            ))}
          </div>
        </section>
      ))}

      {count === 0 ? (
        <p className="rounded-lg border border-dashed border-surface-400 p-6 text-ink-muted">
          No encontramos preguntas con «{query.trim()}». Prueba con otras palabras o{" "}
          <Link href="/contacto" className="font-semibold text-brand-700 underline">
            escríbenos
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
