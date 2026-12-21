"use client";

import { ArrowDown } from "lucide-react";
import { useState } from "react";
import {
  Illustration,
  illustrationFor,
  type IllustrationName,
} from "@/components/brand/illustrations";
import { AUDIENCE_FILTERS, keyFacts, matchesAudience, type AudienceFilter } from "@/lib/products";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/domain/product";

const QUESTIONS: Record<Exclude<AudienceFilter, "todos">, string> = {
  personas: "Para mí",
  ninos: "Para mis hijos",
  negocios: "Para mi negocio u organización",
};

/** Por público, para que las tarjetas no repitan todas la misma alcancía. */
const ACCOUNT_ILLUSTRATION: Partial<Record<Product["audience"], IllustrationName>> = {
  ninos: "coins",
  empresas: "community",
};

/**
 * «¿Para quién es la cuenta?»: filtra por el público que el CMS asigna a cada cuenta y lleva a
 * su bloque. Compara con lo que hay —lema y, si Strapi las publica, dos cifras—, sin
 * rellenar con cifras que la cooperativa no ha dado.
 */
export function SavingsFinder({ products }: { products: Product[] }) {
  const [filter, setFilter] = useState<Exclude<AudienceFilter, "todos">>("personas");
  const shown = products.filter((p) => matchesAudience(p.audience, filter));
  const filters = AUDIENCE_FILTERS.filter(
    (f): f is { key: Exclude<AudienceFilter, "todos">; label: string } => f.key !== "todos",
  );

  return (
    <section aria-labelledby="elige-cuenta" className="bg-surface-50 section-y">
      <div className="shell flex flex-col gap-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="elige-cuenta" className="text-display-md text-balance">
            ¿Para quién es la cuenta?
          </h2>
          <div role="group" aria-label="Para quién" className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={cn(
                  "h-11 rounded-pill border px-5 font-display text-sm font-semibold transition-colors focus-visible:focus-ring",
                  filter === f.key
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-surface-300 bg-white text-ink hover:border-brand-600 hover:text-brand-700",
                )}
              >
                {QUESTIONS[f.key]}
              </button>
            ))}
          </div>
        </div>

        <ul aria-live="polite" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => {
            const facts = keyFacts(p).slice(0, 2);
            return (
              <li key={p.slug} className="motion-safe:animate-pop-in">
                <a
                  href={`#${p.slug}`}
                  className="group flex h-full items-start gap-4 rounded-lg border border-surface-200 bg-white p-5 transition-[border-color,box-shadow] hover:border-brand-600 hover:shadow-card focus-visible:focus-ring"
                >
                  <Illustration
                    name={ACCOUNT_ILLUSTRATION[p.audience] ?? illustrationFor(p.icon, "savings")}
                    className="size-14"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-display text-lg font-bold text-ink group-hover:text-brand-700">
                      {p.name}
                    </span>
                    {(p.tagline ?? p.summary) ? (
                      <span className="line-clamp-2 text-sm text-ink-muted">
                        {p.tagline ?? p.summary}
                      </span>
                    ) : null}
                    {facts.length ? (
                      <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                        {facts.map((f) => (
                          <span key={f.label}>
                            <span className="text-ink-muted">{f.label}: </span>
                            <span className="font-semibold text-ink tabular">{f.value}</span>
                          </span>
                        ))}
                      </span>
                    ) : null}
                    <span className="mt-2 inline-flex items-center gap-1 font-display text-sm font-semibold text-brand-700">
                      Ver la cuenta
                      <ArrowDown
                        aria-hidden
                        className="size-4 transition-transform group-hover:translate-y-0.5"
                      />
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
