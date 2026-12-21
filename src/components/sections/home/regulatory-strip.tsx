import { ArrowUpRight } from "lucide-react";
import { COSEDE_URL, RegulatorLogo, SEPS_URL } from "@/components/brand/badges";
import { RateSeal } from "@/components/brand/rate-seal";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { SEPS_SEGMENT } from "@/config/institution";
import { cn } from "@/lib/utils/cn";

/** «USD 32.000» → sello «Hasta USD / 32.000»; otro formato se muestra tal cual. */
function splitCoverage(coverage: string) {
  const match = /^(USD|\$)\s*(.+)$/i.exec(coverage.trim());
  return match ? { prefix: `Hasta ${match[1]!.toUpperCase()}`, value: match[2]! } : null;
}

/**
 * Confianza regulatoria antes del cierre. A la izquierda la cobertura del Seguro de Depósitos
 * en sello (el monto llega de `site-settings`: es una cifra regulada); a la derecha una tarjeta
 * por organismo con su logo oficial.
 */
export function RegulatoryStrip({
  coverage,
  beforeSlant = false,
}: {
  coverage?: string;
  /** La sigue una banda con corte superior que sube sobre este fondo (`SectionSlant bleed`). */
  beforeSlant?: boolean;
}) {
  const seal = coverage ? splitCoverage(coverage) : null;
  const regulators = [
    {
      key: "cosede" as const,
      name: "COSEDE",
      title: "Depósitos asegurados",
      body: coverage
        ? `Tus depósitos están protegidos hasta ${coverage} por depositante por el Seguro de Depósitos.`
        : "Tus depósitos están protegidos por el Seguro de Depósitos.",
      href: COSEDE_URL,
      domain: "cosede.gob.ec",
    },
    {
      key: "seps" as const,
      name: "SEPS",
      title: "Entidad supervisada",
      body: `Somos una cooperativa del segmento ${SEPS_SEGMENT}, controlada por la Superintendencia de Economía Popular y Solidaria.`,
      href: SEPS_URL,
      domain: "seps.gob.ec",
    },
  ];

  return (
    <section
      aria-labelledby="regulacion"
      className={cn(
        "relative isolate overflow-hidden",
        beforeSlant ? "pt-16 pb-slant lg:pt-24" : "section-y",
      )}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-glow" />
      <div className="shell grid items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <Reveal className="flex flex-col gap-8">
          <SectionHeading
            id="regulacion"
            eyebrow="Seguridad"
            title="Tu dinero, protegido y supervisado"
            intro="Ahorrar con nosotros es ahorrar con respaldo: tus depósitos tienen seguro y la Superintendencia de Economía Popular y Solidaria supervisa a la cooperativa."
          />
          {seal ? (
            <RateSeal
              surface="light"
              size="md"
              prefix={seal.prefix}
              value={seal.value}
              label="por depositante, con el Seguro de Depósitos"
            />
          ) : null}
        </Reveal>

        <RevealGroup as="ul" className="grid gap-5 sm:grid-cols-2">
          {regulators.map((r) => (
            <Reveal as="li" key={r.key}>
              <a
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-surface-200 bg-white transition-[transform,box-shadow,border-color] duration-300 ease-out-soft hover:-translate-y-1 hover:border-brand-600 hover:shadow-card focus-visible:focus-ring"
              >
                <span className="flex h-32 items-center justify-center border-b border-surface-100 px-8">
                  <RegulatorLogo
                    regulator={r.key}
                    className="max-h-20 transition-transform duration-300 ease-out-soft group-hover:scale-[1.03]"
                  />
                </span>
                <span className="flex flex-1 flex-col gap-2 p-6">
                  <span className="font-display text-xs font-semibold tracking-[0.14em] text-brand-600 uppercase">
                    {r.name}
                  </span>
                  <span className="font-display text-lg font-bold text-ink">{r.title}</span>
                  <span className="text-sm text-ink-muted">{r.body}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 font-display text-sm font-semibold text-brand-700">
                    {r.domain}
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                    <span className="sr-only"> (abre en otra pestaña)</span>
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
