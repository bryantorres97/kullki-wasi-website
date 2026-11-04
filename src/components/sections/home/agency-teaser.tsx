import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { MountainLines } from "@/components/brand/mountain-lines";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { ZONE_LABELS, isOffshore, zonesOf } from "@/lib/agencies";
import { countByProvince, fitProjection } from "@/lib/home";
import type { Agency } from "@/types/domain/agency";

const MAP = { width: 420, height: 480, padding: 50 };

/**
 * Presencia territorial: esquema de la red con un punto por agencia, situado con sus
 * coordenadas reales. Solo se rotula la matriz: con toda la red, los nombres se pisan.
 * Galápagos encogería el continente, así que va como nota. Al lado, las provincias con su
 * conteo.
 */
export function AgencyTeaser({ agencies }: { agencies: Agency[] }) {
  if (agencies.length === 0) return null;
  const provinces = countByProvince(agencies);
  const zones = new Intl.ListFormat("es").format(zonesOf(agencies).map((z) => ZONE_LABELS[z]));
  const located = agencies
    .filter((a) => a.lat !== undefined && a.lng !== undefined)
    .map((a) => ({ agency: a, lat: a.lat!, lng: a.lng! }));
  const mainland = located.filter((p) => !isOffshore(p));
  const offshore = located.length - mainland.length;
  const project = fitProjection(mainland, MAP.width, MAP.height, MAP.padding);
  const pins = mainland.map(({ agency, lat, lng }) => ({ agency, ...project(lat, lng) }));
  const places = [...new Set(located.map((p) => p.agency.city ?? p.agency.name))];

  return (
    <section aria-labelledby="agencias" className="section-y">
      <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-8">
          <SectionHeading
            id="agencias"
            eyebrow="Agencias"
            title={`Cerca de ti en ${provinces.length} ${provinces.length === 1 ? "provincia" : "provincias"}`}
            intro={`${agencies.length} puntos de atención${zones ? ` en ${zones}` : ""}.`}
          />
          <RevealGroup as="ul" className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {provinces.map(({ region, count }) => (
              <Reveal
                as="li"
                key={region}
                className="flex items-center justify-between gap-4 border-b border-surface-200 py-3"
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <MapPin aria-hidden className="size-4 text-brand-600" />
                  {region}
                </span>
                <span className="font-display font-bold text-brand-700 tabular">
                  {count}
                  <span className="sr-only"> {count === 1 ? "agencia" : "agencias"}</span>
                </span>
              </Reveal>
            ))}
          </RevealGroup>
          <Link
            href="/agencias"
            className="group inline-flex h-12 items-center gap-2 self-start rounded-pill bg-brand-600 px-6 font-display font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring"
          >
            Ver todas las agencias
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <Reveal className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg bg-glow">
          <MountainLines className="pointer-events-none absolute inset-x-0 bottom-0 w-full text-brand-100" />
          <svg
            viewBox={`0 0 ${MAP.width} ${MAP.height}`}
            role="img"
            aria-label={`Esquema de la red: ${places.join(", ")}`}
            className="relative h-auto w-full"
          >
            {pins.map(({ agency, x, y }) => {
              const main = agency.type === "matriz";
              return (
                <g key={agency.slug}>
                  <title>{agency.name}</title>
                  {main ? (
                    <>
                      <circle cx={x} cy={y} r={18} className="fill-accent-500/40" />
                      <circle
                        cx={x}
                        cy={y}
                        r={12}
                        className="origin-center animate-pulse-ring fill-accent-500 [transform-box:fill-box]"
                      />
                    </>
                  ) : null}
                  <circle
                    cx={x}
                    cy={y}
                    r={main ? 8 : 6}
                    className="fill-brand-600 stroke-white"
                    strokeWidth={2}
                  />
                  {main ? (
                    <text
                      x={x + 24}
                      y={y + 5}
                      className="fill-ink font-display text-[15px] font-semibold"
                    >
                      {agency.city ?? agency.name} · Matriz
                    </text>
                  ) : null}
                </g>
              );
            })}
            {offshore ? (
              <text
                x={16}
                y={MAP.height - 16}
                className="fill-ink font-display text-[15px] font-semibold"
              >
                + {offshore} en Galápagos
              </text>
            ) : null}
          </svg>
        </Reveal>
      </div>
    </section>
  );
}
