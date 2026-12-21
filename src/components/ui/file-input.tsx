"use client";

import { FileText, Upload } from "lucide-react";
import { useState, type ComponentProps } from "react";
import { useFieldControl } from "@/components/ui/field";
import { cn } from "@/lib/utils/cn";

/**
 * Selector de archivo en español. El botón nativo dice "Choose file" o "Seleccionar
 * archivo" según el navegador, y no se puede traducir: aquí el `<input type="file">` real,
 * transparente, cubre un botón dibujado. Teclado, lector de pantalla, arrastrar y soltar y
 * la validación siguen siendo los del navegador.
 */
export function FileInput({
  className,
  onChange,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  const control = useFieldControl(props);
  const [name, setName] = useState<string | null>(null);
  return (
    <div
      className={cn(
        "relative flex min-h-12 items-center gap-3 rounded-md border border-surface-400 bg-white p-1.5 pr-4 transition-[border-color,box-shadow] duration-150",
        "hover:border-brand-600 has-[:focus-visible]:border-brand-600 has-[:focus-visible]:focus-ring",
        "has-[[aria-invalid]]:border-danger has-[[aria-invalid]]:hover:border-danger",
        className,
      )}
    >
      <span
        aria-hidden
        className="inline-flex h-9 shrink-0 items-center gap-2 rounded-pill bg-brand-50 px-4 font-display text-sm font-semibold text-brand-700"
      >
        <Upload className="size-4" />
        {name ? "Cambiar archivo" : "Elegir archivo"}
      </span>
      <span
        aria-hidden
        className={cn(
          "flex min-w-0 items-center gap-1.5 text-sm",
          name ? "text-ink" : "text-ink-muted",
        )}
      >
        {name ? <FileText className="size-4 shrink-0 text-brand-600" /> : null}
        <span className="truncate">{name ?? "Ningún archivo elegido"}</span>
      </span>
      <input
        {...props}
        {...control}
        type="file"
        onChange={(event) => {
          setName(event.target.files?.[0]?.name ?? null);
          onChange?.(event);
        }}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </div>
  );
}
