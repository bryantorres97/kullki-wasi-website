import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import escudo from "../../../public/brand/hormiguita/escudo.png";
import saludo from "../../../public/brand/hormiguita/saludo.png";

/**
 * Mascota. SOLO en Hormiguita Kids, Educación Financiera y consejos de seguridad.
 *
 * Poses disponibles a partir de las piezas del cliente: `escudo` («KW Seguro», para
 * seguridad) y `saludo` (brazos abiertos). `saludo` sale de una pieza de 147px de alto:
 * no usar a más de ~150px hasta recibir el original. La pose `ahorro` del plan queda
 * pendiente de material.
 */
const POSES = {
  escudo: { src: escudo, alt: "Hormiguita de Kullki Wasi con el escudo «KW Seguro»" },
  saludo: { src: saludo, alt: "Hormiguita de Kullki Wasi saludando con los brazos abiertos" },
} as const;

export function Hormiguita({
  pose = "saludo",
  className,
  decorative = false,
  sizes = "160px",
}: {
  pose?: keyof typeof POSES;
  className?: string;
  /** Junto a un texto que ya la nombra, la imagen es decorativa. */
  decorative?: boolean;
  sizes?: string;
}) {
  const { src, alt } = POSES[pose];
  return (
    <Image
      src={src}
      alt={decorative ? "" : alt}
      sizes={sizes}
      className={cn("h-auto w-full max-w-40 select-none", className)}
    />
  );
}
