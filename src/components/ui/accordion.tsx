"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Base del FAQ. Icono `+` que rota a `−` (la barra vertical gira y se oculta). */
export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({
  className,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn("border-b border-surface-200 first:border-t", className)}
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header asChild>
      <h3>
        <AccordionPrimitive.Trigger
          className={cn(
            "group/acc flex w-full items-center justify-between gap-6 py-5 text-left font-display text-lg font-semibold text-ink transition-colors hover:text-brand-700 focus-visible:focus-ring",
            className,
          )}
          {...props}
        >
          {children}
          <span
            aria-hidden
            className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-colors group-data-[state=open]/acc:bg-accent-500 group-data-[state=open]/acc:text-ink"
          >
            <span className="absolute h-0.5 w-3.5 rounded-full bg-current" />
            <span className="absolute h-3.5 w-0.5 rounded-full bg-current transition-transform duration-300 ease-out-soft group-data-[state=open]/acc:rotate-90 group-data-[state=open]/acc:opacity-0" />
          </span>
        </AccordionPrimitive.Trigger>
      </h3>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn("pb-6 text-body text-ink-muted", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
