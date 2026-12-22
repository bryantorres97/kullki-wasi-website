"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Compactar quita 16px al documento y el navegador corrige el scroll en esa medida. Con un solo
 * umbral, la corrección lo cruzaba de vuelta y la cabecera temblaba sin parar: entre ambos
 * valores tiene que haber más de 16px.
 */
const COMPACT_ABOVE = 24;
const EXPAND_BELOW = 4;

/**
 * Contenedor pegajoso del header. Al bajar más de 24px se compacta (80 → 64px) y gana
 * sombra y desenfoque. Solo cambia `data-scrolled`; los hijos se adaptan con
 * `group-data-[scrolled]/header:` y siguen siendo componentes de servidor.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () =>
      setScrolled((compact) => window.scrollY > (compact ? EXPAND_BELOW : COMPACT_ABOVE));
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      data-scrolled={scrolled || undefined}
      className={cn(
        "group/header sticky top-0 z-40 bg-white transition-shadow duration-300",
        "data-[scrolled]:bg-white/90 data-[scrolled]:shadow-card data-[scrolled]:backdrop-blur-md",
      )}
    >
      {children}
      {/* Firma del sitio: línea verde con remate amarillo (sin degradado: ver tokens.css). */}
      <div aria-hidden className="flex h-[3px]">
        <span className="flex-1 bg-brand-500" />
        <span className="w-1/4 max-w-80 bg-accent-500" />
      </div>
    </header>
  );
}
