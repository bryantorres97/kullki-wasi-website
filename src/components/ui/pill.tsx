import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const pillVariants = cva(
  "inline-flex items-center gap-1.5 rounded-pill font-display font-semibold leading-none whitespace-nowrap",
  {
    variants: {
      tone: {
        green: "bg-brand-600 text-white",
        dark: "bg-brand-900 text-white",
        yellow: "bg-accent-500 text-ink",
        soft: "bg-brand-50 text-brand-700",
        outline: "border border-brand-600 text-brand-700",
      },
      size: {
        sm: "px-2.5 py-1 text-xs",
        md: "px-3.5 py-1.5 text-sm",
      },
      /** Sombra dura verde, como las píldoras destacadas de las piezas impresas. */
      seal: { true: "shadow-seal", false: "" },
    },
    defaultVariants: { tone: "green", size: "md", seal: false },
  },
);

export interface PillProps extends ComponentProps<"span">, VariantProps<typeof pillVariants> {}

export function Pill({ className, tone, size, seal, ...props }: PillProps) {
  return <span className={cn(pillVariants({ tone, size, seal }), className)} {...props} />;
}
