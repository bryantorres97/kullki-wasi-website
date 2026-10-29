import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Sobretítulo de sección: Jost 600, mayúsculas espaciadas, verde 600 y una línea corta
 * amarilla a la izquierda. Es la firma tipográfica de todas las secciones.
 */
export function Eyebrow({
  className,
  tone = "brand",
  ...props
}: ComponentProps<"p"> & { tone?: "brand" | "light" }) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-display text-sm font-semibold tracking-[0.18em] uppercase",
        "before:h-[3px] before:w-6 before:shrink-0 before:rounded-full before:bg-accent-500",
        tone === "brand" ? "text-brand-600" : "text-white",
        className,
      )}
      {...props}
    />
  );
}
