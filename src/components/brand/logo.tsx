import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { LOGO_VARIANTS, type LogoShape } from "./logo-paths";

export interface LogoProps extends Omit<ComponentProps<"svg">, "children"> {
  /**
   * - `full`: isotipo + «KULLKI WASI» + «COOPERATIVA DE AHORRO Y CRÉDITO» (header, footer).
   * - `mark`: solo isotipo (espacios reducidos, favicon, sellos).
   * - `stacked`: isotipo sobre el nombre (404, piezas cuadradas).
   */
  shape?: LogoShape;
  /** `brand` = verde 500 del logo; `white` para fondos verdes u oscuros; `ink` monocromo. */
  tone?: "brand" | "white" | "ink";
  /** Nombre accesible. Pasar `""` cuando el logo es decorativo junto a un texto con el nombre. */
  title?: string;
}

const TONES = {
  brand: "text-brand-500",
  white: "text-white",
  ink: "text-ink",
} as const;

/**
 * Logo vectorizado desde `resources/images/kw-logo.jpg` y la pieza «Giros y Remesas
 * 2025» por ajuste automático de trazos. Un único `path` por pieza, en `currentColor`.
 */
export function Logo({
  shape = "full",
  tone = "brand",
  title = "Cooperativa de Ahorro y Crédito Kullki Wasi",
  className,
  ...props
}: LogoProps) {
  const variant = LOGO_VARIANTS[shape];
  const decorative = title === "";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={variant.viewBox}
      fill="currentColor"
      className={cn("block h-auto", TONES[tone], className)}
      role={decorative ? undefined : "img"}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : title}
      focusable="false"
      {...props}
    >
      {variant.paths.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
