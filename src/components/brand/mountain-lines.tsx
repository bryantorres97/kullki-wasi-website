import { cn } from "@/lib/utils/cn";

/**
 * Tres líneas quebradas inspiradas en las laderas del isotipo (pendiente ≈ 0,6, la misma
 * del logo). Decorativo: esquinas de hero y 404.
 */
export function MountainLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
      focusable="false"
      className={cn("text-brand-100", className)}
    >
      <path d="M0 150 L96 92 L150 124 L250 64 L320 106 L400 58 L480 104" />
      <path d="M0 126 L96 68 L150 100 L250 40 L320 82 L400 34 L480 80" opacity="0.7" />
      <path d="M0 102 L96 44 L150 76 L250 16 L320 58 L400 10 L480 56" opacity="0.45" />
    </svg>
  );
}
