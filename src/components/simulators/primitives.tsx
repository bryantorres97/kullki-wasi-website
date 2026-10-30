"use client";

import { Phone } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { PHONES } from "@/config/institution";
import { siteUrl } from "@/config/site-url";
import { cn } from "@/lib/utils/cn";

/** Cifra resumida de un resultado: etiqueta pequeña y valor tabular. */
export function StatTile({
  label,
  value,
  tone = "default",
  hint,
}: {
  label: string;
  value: ReactNode;
  tone?: "default" | "strong";
  hint?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1 rounded-md p-4",
        tone === "strong" ? "bg-brand-900 text-white" : "bg-surface-50 text-ink",
      )}
    >
      <dt className={cn("text-caption", tone === "strong" ? "text-white/80" : "text-ink-muted")}>
        {label}
      </dt>
      <dd
        className={cn(
          "font-display text-lg font-bold whitespace-nowrap tabular",
          tone === "strong" ? "text-accent-500" : "text-ink",
        )}
      >
        {value}
      </dd>
      {hint ? <dd className="text-caption text-ink-muted">{hint}</dd> : null}
    </div>
  );
}

const thousands = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 2 });

/**
 * Monto en dólares con separador de miles es-EC («5.000»). Mientras se escribe se muestra lo
 * tecleado (formatear en vivo movería el cursor); al salir del campo se formatea. Al enfocar
 * NO se cambia el texto: el re-render perdería la selección y lo tecleado se añadiría al final.
 */
export function MoneyInput({
  value,
  onValueChange,
  ...props
}: {
  value: number;
  onValueChange: (value: number) => void;
} & Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type">) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Input
      {...props}
      type="text"
      inputMode="decimal"
      prefix="USD"
      autoComplete="off"
      value={draft ?? thousands.format(value)}
      onChange={(e) => {
        setDraft(e.target.value);
        // «5.000» o «5000» → 5000; «5000,50» → 5000.5.
        const n = Number(e.target.value.replace(/\./g, "").replace(",", "."));
        if (Number.isFinite(n) && e.target.value.trim() !== "") onValueChange(n);
      }}
      onBlur={(e) => {
        setDraft(null);
        props.onBlur?.(e);
      }}
    />
  );
}

/** Entero (meses o días) con sufijo. */
export function IntegerInput({
  value,
  onValueChange,
  suffix,
  ...props
}: {
  value: number;
  onValueChange: (value: number) => void;
  suffix: string;
} & Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type" | "suffix">) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      suffix={suffix}
      autoComplete="off"
      value={draft ?? String(value)}
      onChange={(e) => {
        setDraft(e.target.value);
        const n = Number(e.target.value);
        if (Number.isInteger(n) && e.target.value.trim() !== "") onValueChange(n);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

/** Sin tasas válidas en el CMS no se calcula nada: mensaje y teléfono. */
export function SimulatorUnavailable() {
  return (
    <div
      role="status"
      className="flex flex-col gap-4 rounded-xl border border-surface-200 bg-surface-50 p-8 text-ink"
    >
      <h2 className="font-display text-display-sm">Simulador temporalmente no disponible</h2>
      <p className="max-w-2xl text-ink-muted">
        Estamos actualizando las tasas vigentes. Mientras tanto, un asesor puede calcular tu cuota o
        el rendimiento de tu inversión por teléfono o en cualquiera de nuestras agencias.
      </p>
      <a
        href={`tel:${PHONES.mainE164}`}
        className="inline-flex items-center gap-2 self-start rounded-pill bg-brand-600 px-6 py-3 font-display font-semibold text-white hover:bg-brand-700 focus-visible:focus-ring"
      >
        <Phone aria-hidden className="size-4" />
        Llamar al {PHONES.main}
      </a>
    </div>
  );
}

const subscribeNever = () => () => {};

/**
 * Fecha de hoy solo en el navegador (`null` al prerenderizar): una fecha calculada en el
 * build quedaría congelada en el HTML estático.
 */
export function useToday(): Date | null {
  return useSyncExternalStore(
    subscribeNever,
    () => todayCache ?? (todayCache = new Date()),
    () => null,
  );
}
let todayCache: Date | null = null;

/** Origen real en el navegador (previews incluidas); al prerenderizar, el dominio declarado. */
export function useOrigin(): string {
  return useSyncExternalStore(
    subscribeNever,
    () => window.location.origin,
    () => siteUrl,
  );
}
