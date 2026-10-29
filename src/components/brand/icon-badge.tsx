import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Icono de producto mientras no exista el set propio (§1.8): círculo verde 50, icono de
 * línea verde 700 y un punto amarillo, eco de las píldoras de las piezas impresas.
 */
export function IconBadge({
  icon: Icon,
  size = "md",
  className,
}: {
  icon: LucideIcon;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const box = { sm: "size-10", md: "size-14", lg: "size-18" }[size];
  const glyph = { sm: "size-5", md: "size-7", lg: "size-9" }[size];
  const dot = { sm: "size-2.5", md: "size-3", lg: "size-4" }[size];
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700",
        box,
        className,
      )}
    >
      <Icon className={glyph} strokeWidth={1.75} />
      <span
        className={cn(
          "absolute top-[12%] right-[12%] rounded-full bg-accent-500 ring-2 ring-white",
          dot,
        )}
      />
    </span>
  );
}
