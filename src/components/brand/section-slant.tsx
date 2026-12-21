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
    pattern: { glow: "", mountain: "", none: "" },
  },
  defaultVariants: { tone: "green", cut: "bottom", pattern: "none" },
});

export interface SectionSlantProps
  extends ComponentProps<"section">, VariantProps<typeof slantVariants> {
  /**
   * Lado por el que la banda se monta 4vw sobre la sección vecina, para que el triángulo que
   * deja el corte muestre el fondo de esa sección y no el blanco de la página. La vecina debe
   * reservar ese hueco con `pt-slant` (si va debajo) o `pb-slant` (si va encima).
   */
  bleed?: "top" | "bottom" | "both";
}

/**
 * Banda de marca con corte diagonal: el «swoosh» de los banners convertido en sistema. Junto a
 * una sección con fondo propio, usar `bleed` para que el corte no deje un triángulo blanco.
 */
export function SectionSlant({
  tone,
  cut,
  pattern,
  bleed,
  className,
  children,
  ...props
}: SectionSlantProps) {
  return (
    <section
      className={cn(
        slantVariants({ tone, cut, pattern }),
        bleed && "z-10",
        (bleed === "top" || bleed === "both") && "-mt-[4vw]",
        (bleed === "bottom" || bleed === "both") && "-mb-[4vw]",
        className,
      )}
      {...props}
    >
      {pattern === "glow" ? (
        // Capa aparte: el resplandor y el degradado de marca son ambos background-image.
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -z-10",
            tone === "stone" ? "bg-glow" : "bg-glow-dark",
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
