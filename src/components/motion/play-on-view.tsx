"use client";

import { useInView } from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Marca `data-play` la primera vez que el bloque entra en pantalla, para arrancar una
 * animación CSS de una sola pasada (definida en `globals.css`) cuando por fin se ve.
 */
export function PlayOnView({
  children,
  className,
  amount = 0.6,
}: {
  children: ReactNode;
  className?: string;
  /** Fracción del bloque que debe verse para arrancar. */
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount });
  return (
    <div ref={ref} className={className} data-play={inView ? "" : undefined}>
      {children}
    </div>
  );
}
