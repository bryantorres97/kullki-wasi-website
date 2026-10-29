import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Tabla de datos (amortización, tasas, tarifas). Cifras tabulares, cabecera verde 50,
 * filas zebra. El contenedor hace scroll horizontal en móvil y es enfocable para que el
 * scroll sea operable por teclado.
 */
export function Table({
  className,
  caption,
  ...props
}: ComponentProps<"table"> & { caption?: string }) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className="w-full overflow-x-auto rounded-md border border-surface-200 focus-visible:focus-ring"
    >
      <table className={cn("w-full border-collapse text-sm tabular", className)} {...props}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        {props.children}
      </table>
    </div>
  );
}

export function TableHead({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={cn("bg-brand-50 text-brand-700", className)} {...props} />;
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody className={cn("[&>tr:nth-child(even)]:bg-surface-50", className)} {...props} />;
}

export function TableFoot({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <tfoot
      className={cn("border-t-2 border-brand-600 bg-brand-50 font-semibold text-ink", className)}
      {...props}
    />
  );
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("border-b border-surface-200 last:border-b-0", className)} {...props} />;
}

export function TableHeader({
  className,
  numeric,
  ...props
}: ComponentProps<"th"> & { numeric?: boolean }) {
  return (
    <th
      className={cn(
        "px-4 py-3 font-display text-xs font-semibold tracking-wider whitespace-nowrap uppercase",
        numeric ? "text-right" : "text-left",
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  numeric,
  ...props
}: ComponentProps<"td"> & { numeric?: boolean }) {
  return (
    <td
      className={cn("px-4 py-3 text-ink", numeric && "text-right whitespace-nowrap", className)}
      {...props}
    />
  );
}
