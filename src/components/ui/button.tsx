import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  [
    "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-pill",
    "font-display font-semibold whitespace-nowrap select-none",
    "transition-[background-color,color,box-shadow,transform] duration-200 ease-out-soft",
    "focus-visible:focus-ring active:translate-y-px",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand-600 text-white hover:bg-brand-700",
        accent: "bg-accent-500 text-ink hover:bg-accent-600",
        outline: "border-2 border-brand-600 bg-transparent text-brand-700 hover:bg-brand-50",
        "outline-light":
          "border-2 border-white/80 bg-transparent text-white hover:bg-white hover:text-brand-900",
        ghost: "bg-transparent text-brand-700 hover:bg-brand-50",
        link: "h-auto rounded-sm p-0 text-brand-600 underline-offset-4 hover:text-brand-700 hover:underline",
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-6 text-[0.9375rem]",
        lg: "h-14 px-8 text-base",
        icon: "size-11",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** Renderiza el hijo (p. ej. un `<Link>`) con el estilo del botón. */
  asChild?: boolean;
  /** Icono a la derecha; se desplaza 2px en hover. */
  icon?: ReactNode;
  /** Deshabilita y muestra un indicador; el texto se conserva para lectores de pantalla. */
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  icon,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={asChild ? undefined : disabled || loading}
      aria-disabled={asChild && (disabled || loading) ? true : undefined}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
      <Slottable>{children}</Slottable>
      {icon && !loading ? (
        <span
          aria-hidden
          className="inline-flex transition-transform duration-200 group-hover/button:translate-x-0.5 [&>svg]:size-4"
        >
          {icon}
        </span>
      ) : null}
    </Comp>
  );
}
