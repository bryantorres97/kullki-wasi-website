import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const cardVariants = cva("group/card relative flex flex-col overflow-hidden rounded-lg", {
  variants: {
    variant: {
      default: "border border-surface-200 bg-white",
      elevated: "bg-white shadow-card",
      brand: "bg-brand-900 text-white",
      tinted: "bg-brand-50",
    },
    /** Elevación en hover para tarjetas enlazadas: translateY(-4px) + sombra. */
    interactive: {
      true: "transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card focus-within:-translate-y-1 focus-within:shadow-card",
      false: "",
    },
  },
  defaultVariants: { variant: "default", interactive: false },
});

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {}

export function Card({ className, variant, interactive, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, interactive }), className)} {...props} />;
}

/** Medio a sangre en la parte superior. Sin zoom en hover (evita el desplazamiento percibido). */
export function CardMedia({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("relative aspect-[16/10] overflow-hidden bg-surface-100", className)}
      {...props}
    />
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-1 flex-col gap-3 p-6", className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 className={cn("font-display text-display-sm", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex items-center gap-3 px-6 pb-6", className)} {...props} />;
}
