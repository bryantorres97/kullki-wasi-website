"use client";

import { CircleAlert } from "lucide-react";
import { createContext, use, useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface FieldContextValue {
  id: string;
  labelId: string;
  hintId?: string;
  errorId?: string;
  invalid: boolean;
  required: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/**
 * Props ARIA que un control debe aplicar para quedar ligado a su `Field`.
 * Fuera de un `Field` devuelve `{}` y el control funciona igual.
 */
export function useFieldControl(props: { id?: string; "aria-describedby"?: string }) {
  const field = use(FieldContext);
  if (!field) return {};
  const describedBy = [props["aria-describedby"], field.hintId, field.errorId]
    .filter(Boolean)
    .join(" ");
  return {
    id: props.id ?? field.id,
    "aria-describedby": describedBy || undefined,
    "aria-invalid": field.invalid || undefined,
    "aria-required": field.required || undefined,
  };
}

/** Id de la etiqueta del `Field`, para controles que no son etiquetables con `htmlFor`. */
export function useFieldLabelId(): string | undefined {
  return use(FieldContext)?.labelId;
}

export interface FieldProps {
  label: ReactNode;
  /** Texto de ayuda bajo el control. */
  hint?: ReactNode;
  /** Mensaje de error; marca el control como `aria-invalid`. */
  error?: ReactNode;
  required?: boolean;
  /** Para controles de grupo (radio, checkbox múltiple) la etiqueta es una leyenda. */
  asFieldset?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Etiqueta arriba, control, ayuda debajo y error en rojo con icono. Sin etiquetas flotantes:
 * la etiqueta siempre visible es más legible para socios mayores y en móviles.
 */
export function Field({
  label,
  hint,
  error,
  required = false,
  asFieldset = false,
  className,
  children,
}: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const labelId = `${id}-label`;
  const value = { id, labelId, hintId, errorId, invalid: !!error, required };

  const labelContent = (
    <>
      {label}
      {required ? (
        <span aria-hidden className="ml-0.5 text-danger">
          *
        </span>
      ) : null}
    </>
  );
  const labelClass = "font-display text-sm font-semibold text-ink";

  const body = (
    <>
      {asFieldset ? (
        <legend id={labelId} className={cn(labelClass, "mb-2")}>
          {labelContent}
        </legend>
      ) : (
        <label id={labelId} htmlFor={id} className={labelClass}>
          {labelContent}
        </label>
      )}
      {children}
      {hint ? (
        <p id={hintId} className="text-caption text-ink-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-start gap-1.5 text-caption font-medium text-danger">
          <CircleAlert aria-hidden className="mt-px size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </>
  );

  return (
    <FieldContext value={value}>
      {asFieldset ? (
        <fieldset
          className={cn("flex flex-col gap-1.5", className)}
          aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
        >
          {body}
        </fieldset>
      ) : (
        <div className={cn("flex flex-col gap-1.5", className)}>{body}</div>
      )}
    </FieldContext>
  );
}

/** Clases compartidas por Input, Textarea y el disparador de Select. */
export const controlClasses = cn(
  "w-full rounded-md border border-surface-400 bg-white px-4 text-body text-ink",
  "placeholder:text-ink-muted/70 transition-[border-color,box-shadow] duration-150",
  "hover:border-brand-600 focus-visible:border-brand-600 focus-visible:focus-ring",
  "aria-invalid:border-danger aria-invalid:hover:border-danger",
  "disabled:cursor-not-allowed disabled:bg-surface-100 disabled:opacity-70",
);

export type ControlProps<T extends "input" | "textarea"> = ComponentProps<T>;
