"use client";

import { Phone, RotateCcw } from "lucide-react";
import { useEffect } from "react";
import { MountainLines } from "@/components/brand/mountain-lines";
import { PHONES } from "@/config/institution";

/**
 * Contenido común de `error.tsx` y `global-error.tsx`: mensaje amable, reintento y el
 * teléfono de la matriz (de `config/`, porque si falló la página puede haber fallado el CMS).
 */
export function ErrorPanel({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : undefined;

  return (
    <section className="relative isolate overflow-hidden bg-surface-50">
      <MountainLines className="pointer-events-none absolute -right-16 bottom-0 -z-10 w-[min(100vw,720px)] text-brand-100" />
      <div className="shell flex max-w-3xl flex-col items-start gap-5 py-20 lg:py-28">
        <h1 className="text-display-lg text-ink">Algo no salió como esperábamos</h1>
        <p className="text-body-lg text-ink-muted">
          No pudimos cargar esta página. Inténtalo de nuevo en unos segundos; si el problema
          continúa, llámanos y te atendemos.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex h-11 items-center gap-2 rounded-pill bg-brand-600 px-6 font-display font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring"
          >
            <RotateCcw aria-hidden className="size-4" />
            Reintentar
          </button>
          <a
            href={`tel:${PHONES.mainE164}`}
            className="inline-flex h-11 items-center gap-2 rounded-pill border-2 border-brand-600 px-6 font-display font-semibold text-brand-700 transition-colors hover:bg-brand-50 focus-visible:focus-ring"
          >
            <Phone aria-hidden className="size-4" />
            {PHONES.main}
          </a>
        </div>
        {digest ? (
          <p className="text-caption text-ink-muted">Código de referencia: {digest}</p>
        ) : null}
      </div>
    </section>
  );
}
