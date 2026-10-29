import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const sealVariants = cva("inline-flex flex-col font-display", {
  variants: {
    size: {
      sm: "[--seal-value:2.5rem] [--seal-suffix:1.125rem]",
      md: "[--seal-value:clamp(3rem,2.4rem+2.5vw,4.5rem)] [--seal-suffix:1.5rem]",
      lg: "[--seal-value:var(--text-figure)] [--seal-suffix:clamp(1.5rem,1rem+1.5vw,2.5rem)]",
    },
    /** `dark` sobre bandas verdes/oscuras; `light` sobre fondos claros (cifra en verde 700). */
    surface: {
      dark: "[--seal-color:var(--kw-yellow-500)] [--seal-shadow:var(--kw-green-700)] [--seal-label:var(--kw-white)]",
      light:
        "[--seal-color:var(--kw-green-700)] [--seal-shadow:var(--kw-yellow-500)] [--seal-label:var(--kw-ink-muted)]",
    },
  },
  defaultVariants: { size: "md", surface: "dark" },
});

export interface RateSealProps extends VariantProps<typeof sealVariants> {
  /** Cifra ya formateada en es-EC («13,99», «50.000»). Llega del CMS, nunca de un literal. */
  value: string;
  /** Unidad pequeña junto a la cifra: «%», «USD», «meses». */
  suffix?: string;
  /** Texto bajo la cifra: «Tasa nominal anual», «hasta». */
  label?: string;
  /** Texto encima de la cifra: «desde», «hasta». */
  prefix?: string;
  className?: string;
}

/**
 * Sello de cifra: número grande amarillo con sombra dura verde, como los números 3D de las
 * piezas impresas. Las cifras financieras del sitio se muestran siempre así o en `Pill`
 * amarilla, nunca en gris.
 */
export function RateSeal({
  value,
  suffix,
  label,
  prefix,
  size,
  surface,
  className,
}: RateSealProps) {
  return (
    <span className={cn(sealVariants({ size, surface }), className)}>
      {prefix ? (
        <span className="text-sm font-semibold tracking-[0.12em] text-(--seal-label) uppercase">
          {prefix}
        </span>
      ) : null}
      <span className="flex items-start gap-1 leading-none">
        <span className="text-(length:--seal-value) font-extrabold tracking-[-0.03em] text-(--seal-color) tabular [text-shadow:4px_4px_0_var(--seal-shadow)]">
          {value}
        </span>
        {suffix ? (
          <span className="mt-[0.15em] text-(length:--seal-suffix) font-bold text-(--seal-color) [text-shadow:2px_2px_0_var(--seal-shadow)]">
            {suffix}
          </span>
        ) : null}
      </span>
      {label ? <span className="mt-2 text-sm font-medium text-(--seal-label)">{label}</span> : null}
    </span>
  );
}
