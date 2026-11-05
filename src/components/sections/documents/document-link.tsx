"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { documentMeta, isPreviewable } from "@/lib/documents";
import type { Document } from "@/types/domain/shared";
import { DocumentFrame, OpenDocumentLink, usePreviewSupport } from "./document-preview";

/**
 * Enlace real al archivo que, donde hay visor, lo muestra en un diálogo sin salir de la
 * página. Ctrl/Cmd+clic y los móviles siguen el enlace: abren el archivo en otra pestaña.
 */
export function DocumentLink({
  document,
  className,
  children,
}: {
  document: Document;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const support = usePreviewSupport();

  const onClick = (event: MouseEvent) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (support === "yes" && isPreviewable(document)) {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <>
      <a
        href={document.href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={className}
      >
        {children}
        <span className="sr-only">{NEW_TAB}</span>
      </a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          title={document.title}
          description={documentMeta(document)}
          className="h-[calc(100dvh-2rem)] max-w-6xl gap-4 overflow-hidden p-5 sm:p-6"
        >
          <DocumentFrame
            document={document}
            className="min-h-0 flex-1 overflow-hidden rounded-md border border-surface-200"
          />
          <div className="flex justify-end">
            <OpenDocumentLink document={document} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
