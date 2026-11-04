import { ArrowUpRight, Landmark, ShieldCheck, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { COSEDE_URL, SEPS_URL } from "@/components/brand/badges";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { REGULATOR_LOGOS, SEPS_SEGMENT } from "@/config/institution";

/**
 * Confianza regulatoria antes del cierre: una tarjeta por organismo con su logo oficial
 * (`REGULATOR_LOGOS`; sin archivo, un icono). El monto COSEDE llega de `site-settings`.
 */
export function RegulatoryStrip({ coverage }: { coverage?: string }) {
  const regulators = [
    {
      name: "COSEDE",
      title: "Depósitos asegurados",
      body: coverage
        ? `Tus depósitos están protegidos hasta ${coverage} por depositante por el Seguro de Depósitos.`
        : "Tus depósitos están protegidos por el Seguro de Depósitos.",
      href: COSEDE_URL,
      domain: "cosede.gob.ec",
      logo: REGULATOR_LOGOS.cosede,
      icon: ShieldCheck,
    },
    {
      name: "SEPS",
      title: "Entidad supervisada",
      body: `Somos una cooperativa del segmento ${SEPS_SEGMENT}, controlada por la Superintendencia de Economía Popular y Solidaria.`,
      href: SEPS_URL,
      domain: "seps.gob.ec",
      logo: REGULATOR_LOGOS.seps,
      icon: Landmark,
    },
  ];

  return (
    <section aria-labelledby="regulacion" className="relative isolate overflow-hidden section-y">
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-glow" />
      <div className="shell flex flex-col gap-10">
        <SectionHeading
          id="regulacion"
          eyebrow="Seguridad"
          title="Tu dinero, protegido y supervisado"
        />
        <RevealGroup as="ul" className="grid gap-6 md:grid-cols-2">
          {regulators.map((r) => (
            <Reveal as="li" key={r.name}>
              <a
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col gap-6 rounded-lg border border-surface-200 bg-white p-8 transition-[transform,box-shadow,border-color] duration-300 ease-out-soft hover:-translate-y-1 hover:border-brand-600 hover:shadow-card focus-visible:focus-ring sm:flex-row sm:items-center"
              >
                <Logo logo={r.logo} icon={r.icon} name={r.name} />
                <span className="flex flex-1 flex-col gap-2">
                  <span className="font-display text-xl font-bold text-ink">
                    {r.title} <span className="text-brand-600">· {r.name}</span>
                  </span>
                  <span className="text-ink-muted">{r.body}</span>
                  <span className="inline-flex items-center gap-1 font-display text-sm font-semibold text-brand-600">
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

function Logo({ logo, icon: Icon, name }: { logo: string | null; icon: LucideIcon; name: string }) {
  return (
    <span className="relative flex h-24 w-full shrink-0 items-center justify-center rounded-md bg-surface-50 transition-transform duration-300 ease-out-soft group-hover:scale-105 sm:w-40">
      {logo ? (
        <Image
          src={logo}
          alt={`Logo de ${name}`}
          fill
          sizes="160px"
          className="object-contain p-3"
        />
      ) : (
        <Icon aria-hidden className="size-12 text-brand-600" strokeWidth={1.5} />
      )}
    </span>
  );
}
