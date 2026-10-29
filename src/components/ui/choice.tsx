"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Check } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useFieldControl } from "./field";

const boxBase = cn(
  "peer inline-flex shrink-0 items-center justify-center border-2 border-surface-400 bg-white",
  "transition-colors duration-150 hover:border-brand-600 focus-visible:focus-ring",
  "data-[state=checked]:border-brand-600 data-[state=checked]:bg-brand-600 data-[state=checked]:text-white",
  "aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50",
);

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  /** Texto junto a la casilla; clicable. */
  label?: ReactNode;
}

export function Checkbox({ className, label, id, ...props }: CheckboxProps) {
  const fallbackId = useId();
  const aria = useFieldControl({ id, "aria-describedby": props["aria-describedby"] });
  const controlId = aria.id ?? id ?? fallbackId;

  const box = (
    <CheckboxPrimitive.Root
      className={cn(boxBase, "mt-0.5 size-5 rounded-sm", className)}
      {...props}
      {...aria}
      id={controlId}
    >
      <CheckboxPrimitive.Indicator>
        <Check aria-hidden className="size-3.5" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label) return box;

  return (
    <div className="flex items-start gap-3">
      {box}
      <label htmlFor={controlId} className="cursor-pointer text-body text-ink">
        {label}
      </label>
    </div>
  );
}

export interface RadioGroupProps extends ComponentProps<typeof RadioGroupPrimitive.Root> {
  options: readonly { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean }[];
}

export function RadioGroup({ className, options, ...props }: RadioGroupProps) {
  const groupId = useId();
  const aria = useFieldControl({ "aria-describedby": props["aria-describedby"] });

  return (
    <RadioGroupPrimitive.Root
      className={cn("flex flex-col gap-3", className)}
      {...props}
      aria-describedby={aria["aria-describedby"]}
      aria-invalid={aria["aria-invalid"]}
      aria-required={aria["aria-required"]}
    >
      {options.map((option) => {
        const itemId = `${groupId}-${option.value}`;
        return (
          <div key={option.value} className="flex items-start gap-3">
            <RadioGroupPrimitive.Item
              id={itemId}
              value={option.value}
              disabled={option.disabled}
              className={cn(boxBase, "mt-0.5 size-5 rounded-full data-[state=checked]:bg-white")}
            >
              <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-brand-600" />
            </RadioGroupPrimitive.Item>
            <label htmlFor={itemId} className="flex cursor-pointer flex-col text-body text-ink">
              {option.label}
              {option.hint ? (
                <span className="text-caption text-ink-muted">{option.hint}</span>
              ) : null}
            </label>
          </div>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}

export interface SwitchProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  label?: ReactNode;
}

export function Switch({ className, label, id, ...props }: SwitchProps) {
  const fallbackId = useId();
  const aria = useFieldControl({ id, "aria-describedby": props["aria-describedby"] });
  const controlId = aria.id ?? id ?? fallbackId;

  const control = (
    <SwitchPrimitive.Root
      className={cn(
        "inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-pill border-2 border-transparent bg-surface-400 p-0.5",
        "transition-colors duration-200 focus-visible:focus-ring data-[state=checked]:bg-brand-600",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
      {...aria}
      id={controlId}
    >
      <SwitchPrimitive.Thumb className="block size-5 rounded-full bg-white shadow-card transition-transform duration-200 ease-out-soft data-[state=checked]:translate-x-5" />
    </SwitchPrimitive.Root>
  );

  if (!label) return control;

  return (
    <div className="flex items-center gap-3">
      {control}
      <label htmlFor={controlId} className="cursor-pointer text-body text-ink">
        {label}
      </label>
    </div>
  );
}
