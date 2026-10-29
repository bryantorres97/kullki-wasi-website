"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { controlClasses, useFieldControl } from "./field";

export interface InputProps extends Omit<ComponentProps<"input">, "prefix"> {
  /** Prefijo fijo dentro del campo (p. ej. «USD»). */
  prefix?: ReactNode;
  /** Sufijo fijo dentro del campo (p. ej. «meses»). */
  suffix?: ReactNode;
}

export function Input({ className, prefix, suffix, ...props }: InputProps) {
  const aria = useFieldControl(props);
  const input = (
    <input
      className={cn(
        controlClasses,
        "h-12",
        prefix ? "pl-14" : null,
        suffix ? "pr-20" : null,
        className,
      )}
      {...props}
      {...aria}
    />
  );

  if (!prefix && !suffix) return input;

  return (
    <div className="relative">
      {prefix ? (
        <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-sm font-semibold text-ink-muted">
          {prefix}
        </span>
      ) : null}
      {input}
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-sm font-semibold text-ink-muted">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  const aria = useFieldControl(props);
  return (
    <textarea
      className={cn(controlClasses, "min-h-32 resize-y py-3", className)}
      {...props}
      {...aria}
    />
  );
}
