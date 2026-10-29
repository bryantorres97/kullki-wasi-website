"use client";

import * as SliderPrimitive from "@radix-ui/react-slider";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";
import { useFieldControl, useFieldLabelId } from "./field";

export interface SliderProps extends ComponentProps<typeof SliderPrimitive.Root> {
  /** Nombre accesible del pulgar cuando no hay `Field` (p. ej. «Monto»). */
  thumbLabel?: string;
  /** Texto que anuncia el lector de pantalla para el valor actual (p. ej. «USD 5.000»). */
  valueText?: string;
}

/**
 * Deslizador de monto/plazo de los simuladores. Siempre acompaña a un `Input` numérico:
 * el deslizador es el atajo, el campo es la vía exacta (y la accesible por teclado numérico).
 */
export function Slider({ className, thumbLabel, valueText, ...props }: SliderProps) {
  const aria = useFieldControl({});
  const labelId = useFieldLabelId();
  const thumbs = (props.value ?? props.defaultValue ?? [0]).length;

  return (
    <SliderPrimitive.Root
      className={cn(
        "relative flex h-6 w-full touch-none items-center select-none data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-2 grow overflow-hidden rounded-pill bg-surface-200">
        <SliderPrimitive.Range className="absolute h-full bg-brand-600" />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={thumbLabel}
          aria-labelledby={thumbLabel ? undefined : labelId}
          aria-describedby={aria["aria-describedby"]}
          aria-valuetext={valueText}
          className="block size-6 cursor-grab rounded-full border-[3px] border-brand-600 bg-accent-500 shadow-card transition-transform duration-150 hover:scale-110 focus-visible:focus-ring active:cursor-grabbing"
        />
      ))}
    </SliderPrimitive.Root>
  );
}
