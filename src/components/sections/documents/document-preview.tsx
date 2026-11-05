"use client";

import { ExternalLink, FileText, Loader2 } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { documentMeta, isPreviewable } from "@/lib/documents";
import { cn } from "@/lib/utils/cn";
import type { Document } from "@/types/domain/shared";

/**
 * Dónde hay un visor de PDF integrable: escritorio con ratón y visor nativo. Los navegadores
 * móviles no pintan un PDF dentro de un iframe (Android) o solo su primera página (iOS); allí
 * el enlace abre el archivo en su propio visor. Se pregunta al navegador, no al ancho solo.
 */
const QUERY = "(min-width: 1024px) and (pointer: fine)";

const subscribe = (notify: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

export type PreviewSupport = "pending" | "yes" | "no";

export function usePreviewSupport(): PreviewSupport {
  return useSyncExternalStore<PreviewSupport>(
    subscribe,
    () => (window.matchMedia(QUERY).matches && navigator.pdfViewerEnabled ? "yes" : "no"),
    () => "pending",
  );
}

/** Abre el archivo en otra pestaña: ahí el navegador ofrece también descargarlo. */
export function OpenDocumentLink({
  document,
  className,
}: {
  document: Document;
  className?: string;
}) {
  return (
    <a
      href={document.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill bg-brand-600 px-4 py-2 font-display text-sm font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring",
        className,
      )}
    >
      <ExternalLink aria-hidden className="size-4" />
      Abrir en otra pestaña
      <span className="sr-only">
        : {document.title}
        {NEW_TAB}
      </span>
    </a>
  );
}

/** Visor del PDF; los formatos que no se pueden mostrar ofrecen abrirse aparte. */
export function DocumentFrame({ document, className }: { document: Document; className?: string }) {
  const [loadedHref, setLoadedHref] = useState<string | null>(null);
  const loading = loadedHref !== document.href;

  if (!isPreviewable(document)) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-4 bg-surface-50 p-8 text-center",
          className,
        )}
      >
        <FileText aria-hidden className="size-10 text-brand-600" strokeWidth={1.5} />
        <p className="max-w-sm text-ink">
          {document.title} no se puede mostrar en esta página ({documentMeta(document)}).
        </p>
        <OpenDocumentLink document={document} />
      </div>
    );
  }

  return (
    <div className={cn("relative bg-surface-100", className)}>
      {loading ? (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center gap-3 text-sm text-ink-muted"
        >
          <Loader2
            aria-hidden
            className="size-5 animate-spin text-brand-600 motion-reduce:hidden"
          />
          Cargando documento…
        </div>
      ) : null}
      <iframe
        // `key`: cambiar de PDF no debe mostrar el anterior mientras carga el nuevo.
        key={document.href}
        src={`${document.href}#view=FitH`}
        title={document.title}
        onLoad={() => setLoadedHref(document.href)}
        className={cn("relative size-full border-0", loading && "opacity-0")}
      />
    </div>
  );
}
