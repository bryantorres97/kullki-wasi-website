import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Oculta visualmente sin quitarlo del árbol de accesibilidad. */
export function VisuallyHidden(props: ComponentProps<"span">) {
  return <span className="sr-only" {...props} />;
}

/** Primer elemento enfocable de la página: salta al `<main id="contenido">`. */
export function SkipLink({ href = "#contenido" }: { href?: string }) {
  return (
    <a
      href={href}
      className="fixed top-3 left-3 z-[100] -translate-y-24 rounded-pill bg-brand-900 px-5 py-3 font-display font-semibold text-white transition-transform focus-visible:translate-y-0 focus-visible:focus-ring"
    >
      Saltar al contenido
    </a>
  );
}

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      className={cn("animate-pulse rounded-md bg-surface-200", className)}
      {...props}
    />
  );
}

export interface Crumb {
  name: string;
  path: string;
}

/**
 * Miga de pan visible. El JSON-LD `BreadcrumbList` lo añade el `PageHeader` (fase 4) con
 * `breadcrumbSchema()` de `lib/seo`, a partir de los mismos `items`.
 */
export function Breadcrumbs({
  items,
  tone = "light",
  className,
}: {
  items: Crumb[];
  /** `dark` sobre fotos o bandas verdes. */
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <nav aria-label="Ruta de navegación" className={className}>
      <ol
        className={cn(
          "flex flex-wrap items-center gap-1 text-caption",
          dark ? "text-white/85" : "text-ink-muted",
        )}
      >
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.path} className="flex items-center gap-1">
              {last ? (
                <span
                  aria-current="page"
                  className={cn("font-semibold", dark ? "text-white" : "text-ink")}
                >
                  {item.name}
                </span>
              ) : (
                <>
                  <Link
                    href={item.path}
                    className={cn(
                      "rounded-sm underline-offset-4 hover:underline",
                      dark ? "hover:text-white" : "hover:text-brand-700",
                    )}
                  >
                    {item.name}
                  </Link>
                  <ChevronRight aria-hidden className="size-3.5" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
