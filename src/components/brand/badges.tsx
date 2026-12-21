import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { REGULATOR_LOGOS, SEPS_SEGMENT } from "@/config/institution";
import { cn } from "@/lib/utils/cn";

export const COSEDE_URL = "https://www.cosede.gob.ec";
export const SEPS_URL = "https://www.seps.gob.ec";

type Regulator = "cosede" | "seps";
type LogoVariant = "horizontal" | "vertical";

/**
 * Logo oficial de un organismo (SVG vectorizado, colores oficiales). `alt` vacío por defecto:
 * en todos los usos el nombre del organismo va escrito al lado.
 */
export function RegulatorLogo({
  regulator,
  variant = "horizontal",
  alt = "",
  className,
}: {
  regulator: Regulator;
  variant?: LogoVariant;
  alt?: string;
  className?: string;
}) {
  const logos = REGULATOR_LOGOS[regulator] as Partial<
    Record<LogoVariant, { src: string; width: number; height: number }>
  >;
  const logo = logos[variant] ?? logos.horizontal!;
  return (
    <Image
      src={logo.src}
      width={logo.width}
      height={logo.height}
      alt={alt}
      unoptimized
      className={cn("h-auto w-full object-contain", className)}
    />
  );
}

const tones = {
  light: {
    box: "border-surface-200 bg-white text-ink hover:border-brand-600",
    muted: "text-ink-muted",
    plate: "bg-surface-50",
  },
  dark: {
    box: "border-white/15 bg-white/5 text-white hover:border-white/40 hover:bg-white/10",
    muted: "text-white/75",
    plate: "bg-white",
  },
} as const;

/**
 * Sello de un organismo: el logo en su pastilla (blanca sobre verde: los logos oficiales asumen
 * fondo claro) y al lado qué garantiza. Todo el sello enlaza al sitio del organismo.
 */
function RegulatorBadge({
  regulator,
  href,
  title,
  detail,
  tone,
  className,
}: {
  regulator: Regulator;
  href: string;
  title: string;
  detail: string;
  tone: keyof typeof tones;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex items-center gap-4 rounded-lg border p-3 pr-4 text-left transition-colors focus-visible:focus-ring",
        t.box,
        className,
      )}
    >
      <span
        className={cn(
          "flex h-14 w-28 shrink-0 items-center justify-center rounded-md px-2.5",
          t.plate,
        )}
      >
        <RegulatorLogo regulator={regulator} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-display text-sm leading-snug font-bold">{title}</span>
        <span className={cn("text-caption", t.muted)}>{detail}</span>
      </span>
      <ArrowUpRight
        aria-hidden
        className={cn(
          "size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
          t.muted,
        )}
      />
      <span className="sr-only"> (abre en otra pestaña)</span>
    </a>
  );
}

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
    <RegulatorBadge
      regulator="cosede"
      href={COSEDE_URL}
      title="Depósitos asegurados por COSEDE"
      detail={
        coverage ? `Hasta ${coverage} por depositante` : "Conoce la cobertura en cosede.gob.ec"
      }
      tone={tone}
      className={className}
    />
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
    <RegulatorBadge
      regulator="seps"
      href={SEPS_URL}
      title="Supervisada por la SEPS"
      detail={`Cooperativa del segmento ${SEPS_SEGMENT}`}
      tone={tone}
      className={className}
    />
  );
}
