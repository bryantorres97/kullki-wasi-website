import { Landmark, ShieldCheck } from "lucide-react";
import { SEPS_SEGMENT } from "@/config/institution";
import { cn } from "@/lib/utils/cn";

const badgeBase =
  "inline-flex items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors";

const tones = {
  light: "border-surface-200 bg-white text-ink",
  dark: "border-white/20 bg-white/5 text-white",
} as const;

export const COSEDE_URL = "https://www.cosede.gob.ec";
export const SEPS_URL = "https://www.seps.gob.ec";

/**
 * Sello del Seguro de Depósitos. El monto de cobertura es una cifra regulada: llega del CMS
 * (`site-settings`) y no se escribe aquí; sin él, el sello solo afirma la cobertura.
 */
export function CosedeBadge({
  coverage,
  tone = "light",
  className,
}: {
  /** Monto formateado («USD 32.000»). */
  coverage?: string;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <a
      href={COSEDE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        badgeBase,
        tones[tone],
        "hover:border-brand-600 focus-visible:focus-ring",
        className,
      )}
    >
      <ShieldCheck
        aria-hidden
        className={cn("size-8 shrink-0", tone === "light" ? "text-brand-600" : "text-accent-500")}
      />
      <span className="flex flex-col">
        <span className="font-display text-sm font-bold">Depósitos asegurados por COSEDE</span>
        <span className={cn("text-caption", tone === "light" ? "text-ink-muted" : "text-white/80")}>
          {coverage
            ? `Cobertura hasta ${coverage} por depositante`
            : "Conoce la cobertura en cosede.gob.ec"}
          <span className="sr-only"> (abre en otra pestaña)</span>
        </span>
      </span>
    </a>
  );
}

export function SepsBadge({
  tone = "light",
  className,
}: {
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <a
      href={SEPS_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        badgeBase,
        tones[tone],
        "hover:border-brand-600 focus-visible:focus-ring",
        className,
      )}
    >
      <Landmark
        aria-hidden
        className={cn("size-8 shrink-0", tone === "light" ? "text-brand-600" : "text-accent-500")}
      />
      <span className="flex flex-col">
        <span className="font-display text-sm font-bold">Supervisada por la SEPS</span>
        <span className={cn("text-caption", tone === "light" ? "text-ink-muted" : "text-white/80")}>
          Segmento {SEPS_SEGMENT}
          <span className="sr-only"> (abre en otra pestaña)</span>
        </span>
      </span>
    </a>
  );
}
