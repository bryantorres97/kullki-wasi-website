import { Download, ExternalLink, FileText } from "lucide-react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils/cn";
import type { Document } from "@/types/domain/shared";

/** Etiqueta del formato («PDF») o «Enlace» para documentos externos. */
export const documentKind = (doc: Pick<Document, "ext" | "external">) =>
  doc.ext ? doc.ext.toUpperCase() : doc.external ? "Enlace" : "Archivo";

/**
 * Lista de documentos descargables: título, fecha y formato, con el enlace en toda la
 * fila. Los PDF se abren en otra pestaña (el visor del navegador), igual que los externos.
 */
export function DocumentList({
  documents,
  className,
}: {
  documents: readonly Document[];
  className?: string;
}) {
  if (documents.length === 0) return null;
  return (
    <ul
      className={cn(
        "flex flex-col divide-y divide-surface-200 rounded-lg border border-surface-200 bg-white",
        className,
      )}
    >
      {documents.map((doc) => (
        <li key={`${doc.href}-${doc.title}`}>
          <DocumentLink doc={doc} />
        </li>
      ))}
    </ul>
  );
}

export function DocumentLink({ doc }: { doc: Document }) {
  const Action = doc.external ? ExternalLink : Download;
  return (
    <a
      href={doc.href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-brand-50 focus-visible:focus-ring focus-visible:outline-none"
    >
      <span
        aria-hidden
        className="flex size-11 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-700 group-hover:bg-white"
      >
        <FileText className="size-5" strokeWidth={1.75} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-display font-semibold text-ink group-hover:text-brand-700">
          {doc.title}
        </span>
        <span className="text-caption text-ink-muted">
          {documentKind(doc)}
          {doc.date ? (
            <>
              {" · "}
              <time dateTime={doc.date}>{formatDate(doc.date)}</time>
            </>
          ) : null}
        </span>
      </span>
      <Action aria-hidden className="size-5 shrink-0 text-brand-600" />
      <span className="sr-only">{NEW_TAB}</span>
    </a>
  );
}
