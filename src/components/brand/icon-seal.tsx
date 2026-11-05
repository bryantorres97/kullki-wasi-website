import type { LucideIcon } from "lucide-react";

/**
 * Icono centrado en un sello verde con punto amarillo: el de las tarjetas de productos de la
 * portada. Dentro de un `group`, se eleva y gira un poco al pasar el puntero.
 */
export function IconSeal({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden
      className="relative flex size-20 items-center justify-center rounded-full bg-brand-gradient text-white shadow-card ring-8 ring-white transition-transform duration-300 ease-out-soft group-hover:-translate-y-1 group-hover:rotate-6"
    >
      <Icon className="size-9" strokeWidth={1.75} />
      <span className="absolute top-1 right-1 size-4 rounded-full bg-accent-500 ring-2 ring-white" />
    </span>
  );
}

/** Resplandor verde detrás del sello. El contenedor necesita `relative isolate`. */
export function SealGlow() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 top-0 -z-10 h-32 origin-top bg-glow [mask-image:linear-gradient(to_bottom,black_45%,transparent)] transition-transform duration-500 ease-out-soft group-hover:scale-y-125"
    />
  );
}
