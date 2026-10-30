"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Dialog y Sheet comparten primitivo (Radix Dialog): foco atrapado, cierre con Esc y con
 * clic fuera, foco devuelto al disparador. `Sheet` es el cajón móvil (lateral o inferior).
 */

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

function Overlay() {
  return (
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-brand-900/60 data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in" />
  );
}

function CloseButton({ className }: { className?: string }) {
  return (
    <DialogPrimitive.Close
      className={cn(
        "inline-flex size-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface-100 hover:text-ink focus-visible:focus-ring",
        className,
      )}
    >
      <X aria-hidden className="size-5" />
      <span className="sr-only">Cerrar</span>
    </DialogPrimitive.Close>
  );
}

interface PanelHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Oculta visualmente el título (sigue siendo el nombre accesible). */
  hideTitle?: boolean;
}

function PanelHeader({ title, description, hideTitle }: PanelHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4",
        hideTitle && "absolute top-4 right-4",
      )}
    >
      <div className={cn("flex flex-col gap-1", hideTitle && "sr-only")}>
        <DialogPrimitive.Title className="font-display text-display-sm text-ink">
          {title}
        </DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description className="text-body text-ink-muted">
            {description}
          </DialogPrimitive.Description>
        ) : null}
      </div>
      {/* Sin título visible el botón flota sobre el contenido (p. ej. una imagen): fondo propio. */}
      <CloseButton className={hideTitle ? "bg-white/90 shadow-card" : "-mt-1 -mr-2"} />
    </div>
  );
}

export interface DialogContentProps
  extends Omit<ComponentProps<typeof DialogPrimitive.Content>, "title">, PanelHeaderProps {}

export function DialogContent({
  className,
  children,
  title,
  description,
  hideTitle,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <Overlay />
      <DialogPrimitive.Content
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-5 overflow-y-auto rounded-lg bg-white p-6 shadow-card sm:p-8",
          "data-[state=closed]:animate-fade-out data-[state=open]:animate-fade-in",
          className,
        )}
        {...(description ? {} : { "aria-describedby": undefined })}
        {...props}
      >
        <PanelHeader title={title} description={description} hideTitle={hideTitle} />
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

const sheetVariants = cva(
  "fixed z-50 flex flex-col gap-5 overflow-y-auto bg-white p-6 shadow-card",
  {
    variants: {
      side: {
        right:
          "inset-y-0 right-0 h-dvh w-[min(100vw-3rem,24rem)] data-[state=closed]:animate-slide-out-right data-[state=open]:animate-slide-in-right",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg data-[state=closed]:animate-slide-out-bottom data-[state=open]:animate-slide-in-bottom",
      },
    },
    defaultVariants: { side: "right" },
  },
);

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export interface SheetContentProps
  extends
    Omit<ComponentProps<typeof DialogPrimitive.Content>, "title">,
    PanelHeaderProps,
    VariantProps<typeof sheetVariants> {}

export function SheetContent({
  className,
  children,
  side,
  title,
  description,
  hideTitle,
  ...props
}: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <Overlay />
      <DialogPrimitive.Content
        className={cn(sheetVariants({ side }), className)}
        {...(description ? {} : { "aria-describedby": undefined })}
        {...props}
      >
        <PanelHeader title={title} description={description} hideTitle={hideTitle} />
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
