import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { pageWindow } from "@/lib/news";
import { cn } from "@/lib/utils/cn";

const item =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-pill px-3 font-display text-sm font-semibold tabular focus-visible:focus-ring";

/** Paginación con enlaces reales (rastreables y sin JS). */
export function Pagination({
  page,
  pageCount,
  href,
}: {
  page: number;
  pageCount: number;
  href: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Paginación" className="flex justify-center">
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          {page > 1 ? (
            <Link
              href={href(page - 1)}
              rel="prev"
              className={cn(item, "text-brand-700 hover:bg-brand-50")}
            >
              <ChevronLeft aria-hidden className="size-4" />
              Anterior
            </Link>
          ) : null}
        </li>
        {pageWindow(page, pageCount).map((p, i) =>
          p === null ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-ink-muted">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={href(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Página ${p}`}
                className={cn(
                  item,
                  p === page ? "bg-brand-600 text-white" : "text-ink hover:bg-brand-50",
                )}
              >
                {p}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < pageCount ? (
            <Link
              href={href(page + 1)}
              rel="next"
              className={cn(item, "text-brand-700 hover:bg-brand-50")}
            >
              Siguiente
              <ChevronRight aria-hidden className="size-4" />
            </Link>
          ) : null}
        </li>
      </ul>
    </nav>
  );
}
