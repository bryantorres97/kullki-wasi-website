import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { MountainLines } from "./mountain-lines";

const slantVariants = cva("relative isolate overflow-hidden", {
  variants: {
    tone: {
      green: "bg-brand-gradient text-white",
      dark: "bg-brand-900 text-white",
      stone: "bg-surface-100 text-ink",
    },
    /** Lado del corte diagonal. El ángulo es único en todo el sitio (ver patterns.css). */
    cut: {
      bottom: "slant-bottom pt-16 pb-[calc(4vw+4rem)] lg:pt-24 lg:pb-[calc(4vw+6rem)]",
      top: "slant-top pt-[calc(4vw+4rem)] pb-16 lg:pt-[calc(4vw+6rem)] lg:pb-24",
      both: "slant-both py-[calc(4vw+4rem)] lg:py-[calc(4vw+6rem)]",
      none: "section-y",
    },
    pattern: { chumbi: "", mountain: "", none: "" },
  },
  defaultVariants: { tone: "green", cut: "bottom", pattern: "none" },
});

export interface SectionSlantProps
  extends ComponentProps<"section">, VariantProps<typeof slantVariants> {}

/**
 * Banda de marca con corte diagonal: el «swoosh» de los banners convertido en sistema. La
 * sección siguiente debe subir con `-mt-[4vw]` para cerrar el hueco del corte.
 */
export function SectionSlant({
  tone,
  cut,
  pattern,
  className,
  children,
  ...props
}: SectionSlantProps) {
  return (
    <section className={cn(slantVariants({ tone, cut, pattern }), className)} {...props}>
      {pattern === "chumbi" ? (
        // Capa aparte: el patrón y el degradado de marca son ambos background-image.
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -z-10",
            tone === "stone" ? "pattern-chumbi" : "pattern-chumbi-dark",
          )}
        />
      ) : null}
      {pattern === "mountain" ? (
        <MountainLines
          className={cn(
            "pointer-events-none absolute -right-10 bottom-[4vw] -z-10 w-[min(60vw,520px)]",
            tone === "stone" ? "text-brand-100" : "text-white/15",
          )}
        />
      ) : null}
      <div className="shell">{children}</div>
    </section>
  );
}
